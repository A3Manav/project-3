import os
import ast
from collections import defaultdict

# --- Configuration ---
# The root directory to start scanning from
ROOT_DIR = 'D:/Ironbook/fe-poc-media-content-generation'

# The name for the output report file
OUTPUT_FILENAME = 'project_analysis_fe.txt'

# Directories and files to ignore
IGNORE_LIST = {
    '__pycache__', '.git', '.vscode', '.idea', 'node_modules', 'venv',
    '.venv', 'dist', 'build', 'docs', 'tests',
    'generated_images',  # Added this folder to the ignore list
    'analyze_project.py', # The script itself
}
# --- End Configuration ---

# This will store all our collected data
codebase = {}
# This will map file paths to the module paths
file_to_module = {}

def get_module_path_from_file(filepath):
    """Converts a file path like 'my_app/utils/helpers.py' to 'my_app.utils.helpers'."""
    rel_path = os.path.relpath(filepath, ROOT_DIR)
    module_str, _ = os.path.splitext(rel_path)
    return module_str.replace(os.sep, '.')

def parse_type_hint(node):
    """
    Safely converts an AST type hint node to a string.
    Requires Python 3.9+ for ast.unparse().
    """
    if node is None:
        return "Any"
    try:
        return ast.unparse(node)
    except (AttributeError, TypeError):
        return "ComplexType"

def analyze_file_definitions(filepath, module_path):
    """
    First pass: Find all class and function definitions in a file.
    """
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            tree = ast.parse(f.read(), filename=filepath)
    except Exception:
        return

    def traverse_node(node, parent_context):
        if isinstance(node, ast.ClassDef):
            full_name = f"{module_path}.{node.name}"
            codebase[full_name] = {
                'type': 'class', 'name': node.name, 'file': filepath, 'imported_in': set()
            }
            for child_node in node.body:
                traverse_node(child_node, parent_context=full_name)
        elif isinstance(node, ast.FunctionDef):
            is_method = parent_context.startswith(module_path + ".")
            full_name = f"{parent_context}.{node.name}" if is_method else f"{module_path}.{node.name}"
            params = [f"{arg.arg}: {parse_type_hint(arg.annotation)}" for arg in node.args.args]
            codebase[full_name] = {
                'type': 'function', 'name': node.name,
                'parent_class': parent_context if is_method else None, 'file': filepath,
                'params': params, 'returns': parse_type_hint(node.returns), 'imported_in': set()
            }

    traverse_node(tree, parent_context=module_path)

def analyze_file_imports(filepath, module_path):
    """
    Second pass: Find all 'from ... import ...' statements to track usage.
    """
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            tree = ast.parse(f.read(), filename=filepath)
    except Exception:
        return

    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom):
            source_module = ""
            if node.level > 0:
                level_path = module_path.split('.')[:-node.level]
                source_module = ".".join(level_path)
                if node.module:
                    source_module += f".{node.module}"
            else:
                source_module = node.module

            for alias in node.names:
                full_imported_path = f"{source_module}.{alias.name}"
                if full_imported_path in codebase:
                    codebase[full_imported_path]['imported_in'].add(filepath)

def generate_report(output_filename):
    """
    Third pass: Walk the directory tree and write the formatted output to a file.
    """
    file_definitions = defaultdict(lambda: {'classes': [], 'functions': []})
    for full_name, details in codebase.items():
        if details['type'] == 'class':
            file_definitions[details['file']]['classes'].append(full_name)
        elif details['type'] == 'function' and not details['parent_class']:
            file_definitions[details['file']]['functions'].append(full_name)

    # Write all output to the specified file
    with open(output_filename, 'w', encoding='utf-8') as f:
        f.write(f"🔬 Project Analysis for: {os.path.abspath(ROOT_DIR)}\n\n")
        
        for root, dirs, files in os.walk(ROOT_DIR, topdown=True):
            dirs[:] = [d for d in dirs if d not in IGNORE_LIST]
            
            level = root.replace(ROOT_DIR, '').count(os.sep)
            indent = ' ' * 4 * level
            
            if os.path.basename(root) != '.':
                f.write(f'{indent}📂 {os.path.basename(root)}/\n')

            sub_indent = ' ' * 4 * (level + 1)
            for file_name in sorted(files):
                filepath = os.path.join(root, file_name)
                if file_name in IGNORE_LIST: continue
                
                if not file_name.endswith('.py'):
                    f.write(f'{sub_indent}📄 {file_name}\n')
                    continue
                
                f.write(f'{sub_indent}🐍 {file_name}\n')
                
                # Print Classes and their Methods
                for class_name in sorted(file_definitions[filepath]['classes']):
                    class_details = codebase[class_name]
                    f.write(f"{sub_indent}    💠 class {class_details['name']}:\n")
                    if class_details['imported_in']:
                        imports = [os.path.relpath(p, ROOT_DIR) for p in class_details['imported_in']]
                        f.write(f"{sub_indent}        - Imported In: {', '.join(sorted(imports))}\n")

                    for item_name, item_details in codebase.items():
                        if item_details.get('parent_class') == class_name:
                            params_str = ", ".join(item_details['params'])
                            f.write(f"{sub_indent}        - def {item_details['name']}({params_str}) -> {item_details['returns']}\n")

                # Print Standalone Functions
                for func_name in sorted(file_definitions[filepath]['functions']):
                    func_details = codebase[func_name]
                    params_str = ", ".join(func_details['params'])
                    f.write(f"{sub_indent}    🔹 def {func_details['name']}({params_str}) -> {func_details['returns']}:\n")
                    if func_details['imported_in']:
                        imports = [os.path.relpath(p, ROOT_DIR) for p in func_details['imported_in']]
                        f.write(f"{sub_indent}        - Imported In: {', '.join(sorted(imports))}\n")

def main():
    """Main execution function."""
    # PASS 1: Discover all definitions
    for root, dirs, files in os.walk(ROOT_DIR, topdown=True):
        dirs[:] = [d for d in dirs if d not in IGNORE_LIST]
        for file in files:
            if file.endswith('.py') and file not in IGNORE_LIST:
                filepath = os.path.join(root, file)
                module_path = get_module_path_from_file(filepath)
                file_to_module[filepath] = module_path
                analyze_file_definitions(filepath, module_path)

    # PASS 2: Discover all imports
    for filepath, module_path in file_to_module.items():
        analyze_file_imports(filepath, module_path)

    # PASS 3: Generate the report file
    generate_report(os.path.join(ROOT_DIR, OUTPUT_FILENAME))

    print(f"✅ Analysis complete. Report saved to: {os.path.join(ROOT_DIR, OUTPUT_FILENAME)}")

if __name__ == '__main__':
    main()