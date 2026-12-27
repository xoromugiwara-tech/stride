import {account} from './handler.mjs'
Deno.serve(req=>account(req,(key:string)=>Deno.env.get(key)))
