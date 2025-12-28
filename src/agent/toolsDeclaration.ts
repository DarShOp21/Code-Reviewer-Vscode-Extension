import { Type , FunctionDeclaration } from "@google/genai";

export const toolsDeclaration : FunctionDeclaration[] = [
    {
        name : 'list_files',
        description: 'List project files',
        parameters: {
            type: Type.OBJECT,
            properties: {
                directory: { 
                    type: Type.STRING,
                    description : 'Path to the directory'
                }
            },
            required: ['directory']
        }
    },
    {
        name : 'read_file',
        description: 'Read a file',
        parameters: {
            type: Type.OBJECT,
            properties: {
                file_path: { 
                    type: Type.STRING,
                    description : 'Path to the file to read'
                },
                
            },
            required: ['file_path']
        }
    },
    {
        name: 'write_file',
        description: 'Write content to a file',
        parameters: {
            type: Type.OBJECT,
            properties: {
                file_path: { 
                    type: Type.STRING,
                    description : 'Path to the file to write/update'
                },
                content: { 
                    type: Type.STRING,
                    description : 'Updated file content'
                }
            },
            required: ['file_path', 'content']
        }
    },
  {
    name: 'write_documentation',
    description: 'Write documentation report',
    parameters: {
      type: Type.OBJECT,
      properties: {
        directory: { 
            type: Type.STRING,
            description : 'Path to the directory'
        },
        content: { 
            type: Type.STRING,
            description : 'Content of the documentation file'
        }
      },
      required: ['directory', 'content']
    }
  },
  {
    name : 'add_comments',
    description : 'Add comments to a code file',
    parameters : {
        type : Type.OBJECT,
        properties : {
            file_path : {
                type : Type.STRING,
                description : 'Path to the file to add the comments'
            },
            content : { 
                type : Type.STRING,
                description : 'Content of code file along with comments'
            }
        },
        required : ['file_path','content']
    }
  }
]