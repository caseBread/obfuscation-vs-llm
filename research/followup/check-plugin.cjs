const {rollup}=require('rollup')
const plugin=require('../../dist/rollup')
const {cases}=require('../reproduce.cjs')
const fs=require('node:fs/promises'), path=require('node:path'), os=require('node:os')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
async function check(){
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'verify-plugin-'))
  const hashes=[]
  try {
    for(const game of ['10block','sokoban','gomoku']){
      const input=path.join(root,game+'.mjs')
      await fs.copyFile(path.resolve(__dirname,game==='10block'?'../results/10block-reference.mjs':'../controls/'+game+'.mjs'),input)
      for(const level of 'ABCDE'){
        let report
        const build=await rollup({input,plugins:[plugin({level,root,seed:'catalog-ablation-20261125',cases,dataTargets:{'10block.mjs':['CATALOG']},onReport:r=>{report=r}})]})
        try {
          const {output}=await build.generate({format:'es',sourcemap:false})
          assert.equal(report.verification,'passed')
          const expected=await fs.readFile(path.resolve(__dirname,'../results/'+game+'-'+level+'.mjs'),'utf8')
          assert.equal(output[0].code,expected)
          hashes.push({game,level,sha256:createHash('sha256').update(expected).digest('hex'),emitted:report.emitted})
        } finally {await build.close()}
      }
    }
    await fs.writeFile(path.join(__dirname,'plugin-builds.json'),JSON.stringify(hashes,null,2)+'\n')
    console.log('15/15 byte-identical plugin builds')
  } finally {await fs.rm(root,{recursive:true,force:true})}
}
check().catch(e=>{console.error(e);process.exitCode=1})
