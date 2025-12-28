import * as tools from './tools.js';

export const toolRegistry : Record<string , Function> = {
    list_files : tools.listFiles,
    read_file : tools.readFile,
    write_file : tools.writeFile,
    write_documentation : tools.writeDocumentation,
    add_comments : tools.addComments
}