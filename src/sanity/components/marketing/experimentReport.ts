type ReportRow = { label: string; values: string[] }

export function experimentReport(title: string, period: string, variants: string[], rows: ReportRow[], notes: string[]) {
  const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><style>
@page{size:letter;margin:0.65in}
body{font:16px/1.5 Arial,sans-serif;color:#24434d;margin:5vw auto;max-width:850px;padding:0 4vw}
header{border-top:5px solid #007385;padding-top:16px;font-size:14px;font-weight:bold;color:#007385}
h1{font:normal 40px/1.1 Georgia,serif;margin:30px 0 8px;letter-spacing:-1px}
small{font-size:14px;color:#47626b}
table{width:100%;border-collapse:collapse;margin:30px 0;font-size:15px;font-variant-numeric:tabular-nums}
th,td{padding:12px 8px;border-bottom:1px solid #cadbdc;text-align:right}
th:first-child{text-align:left}thead{color:#007385}tr{break-inside:avoid}
p{margin:16px 0}p:first-of-type{font:23px/1.3 Georgia,serif;border-left:3px solid #ce6329;padding-left:16px}
@media print{body{margin:0;padding:0;font-size:14px}th,td{padding:8px;font-size:13px}h1{font-size:32px}}
</style><header>GoInvo &nbsp; / &nbsp; A/B testing</header>
<h1>${escape(title)}</h1><small>${escape(period)}</small>
<table><thead><tr><th scope="col">Measure</th>${variants.map(v=>`<th scope="col">${escape(v)}</th>`).join('')}</tr></thead>
<tbody>${rows.map(row=>`<tr><th scope="row">${escape(row.label)}</th>${row.values.map(value=>`<td>${escape(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>
${notes.map(note=>`<p>${escape(note)}</p>`).join('')}</html>`
}
