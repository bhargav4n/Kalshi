// The d means declaration
// A .d.ts file holds only type information, no real code. TypeScript reads it to learn about types, but it never becomes JavaScript.
// This file never becomes js.

// There are two types of files : module and script
// Modules  - is the private file with import export
// Script - is the file that anyone can access, there is no use of decalre global, beacuse everything is global

// This file is a module : because of export or import.
// Now that it is module : module means file that is private and if you write something to Express namespace, ts thinks it as a new private namepace
// So the only way to access the global file / global variables / global namespace is through, declare global
declare global
{
    namespace Express
    {
        interface Request
        {
            userId? : string
        }
    }
}

export {};