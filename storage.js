const STORAGE_KEY='chatgpt_fc_3_career_v1';
function saveGame(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true}catch(e){console.error(e);return false}}
function loadGame(){try{const raw=localStorage.getItem(STORAGE_KEY);return raw?JSON.parse(raw):null}catch(e){return null}}
function exportSave(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='chatgpt-fc-career.json';a.click();URL.revokeObjectURL(url)}
function importSave(file){const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!data.clubId||!Array.isArray(data.players)||!Array.isArray(data.table))throw new Error('invalid');state=data;saveGame();render();toast('فایل ذخیره با موفقیت بارگذاری شد')}catch(e){toast('فایل ذخیره معتبر نیست')}};reader.readAsText(file)}
