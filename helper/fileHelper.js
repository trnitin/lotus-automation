// const fs = require('fs').promises;
import fs from 'fs/promises'

export const  fileReaders = async(filename) =>{
    let x = await fs.readFile(filename,'utf8')
    let data = await JSON.parse(x)
   return data
}