export type MoneyTx={kind:'income'|'expense',amount:number,category:string,date:Date};
export function monthlySummary(transactions:MoneyTx[],month:string){
 const current=transactions.filter(x=>new Date(x.date).toISOString().slice(0,7)===month);
 const income=current.filter(x=>x.kind==='income').reduce((s,x)=>s+x.amount,0);
 const expenses=current.filter(x=>x.kind==='expense').reduce((s,x)=>s+x.amount,0);
 const byCategory:Record<string,number>={};for(const x of current.filter(x=>x.kind==='expense'))byCategory[x.category]=(byCategory[x.category]??0)+x.amount;
 return {month,income,expenses,net:income-expenses,savingsRate:income>0?Math.round((income-expenses)/income*10000)/100:null,byCategory,transactionCount:current.length};
}
export function statementPreview(text:string){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);const entries:{date:string,description:string,amount:number,kind:'income'|'expense',category:string}[]=[];
 // Deliberately conservative: only capture dates and clearly signed amount on one line.
 for(const line of lines){const date=line.match(/\b(\d{2})[\/-](\d{2})[\/-](\d{4})\b/);const amt=line.match(/(?:^|\s)([+-])\s*(?:₹|INR\s*)?([\d,]+\.\d{2})\s*$/i);if(!date||!amt)continue;
 const iso=`${date[3]}-${date[2]}-${date[1]}`;if(Number.isNaN(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso)continue;
 const amount=Number(amt[2].replace(/,/g,''));if(!(amount>0))continue;
 entries.push({date:iso,description:line.slice(0,160),amount,kind:amt[1]==='+'?'income':'expense',category:'Uncategorized'});
 }
 return {entries,linesAnalyzed:lines.length,warning:'Preview only. Verify dates, direction and amounts before import; unsupported statement layouts may yield no rows.'};
}
