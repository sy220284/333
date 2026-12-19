// Shared test dimension only. No viewport scaling or gameplay changes.
const assert=require('node:assert/strict');
function widths(env=process.env){
 const value=env.BROWSER_WIDTH;
 if(value===undefined||value==='')return[320,390];
 assert(value==='320'||value==='390','BROWSER_WIDTH must be exactly 320 or 390');
 return[Number(value)];
}
module.exports={widths};
