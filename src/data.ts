export const firms = [
 { name: 'ABC Technologies Pvt. Ltd.', gst: '09AAAAA0000A1Z5', docs: 6, active: 4 },
 { name: 'XYZ Infrastructure Pvt. Ltd.', gst: '09BBBBB0000B1Z5', docs: 4, active: 1 },
];
export const tender = { no: 'UP/2026/ABC/001', title: 'Supply and Installation of IT Infrastructure', dept: 'Government Department, Uttar Pradesh', deadline: '2027-01-15', desc: 'Supply, installation and commissioning of servers, network equipment and desktops.' };
export type Tender = typeof tender;
export const sampleFiles = [['NIT.pdf','1.2 MB'],['BOQ.xlsx','86 KB'],['Eligibility_Criteria.pdf','640 KB'],['Annexure.pdf','410 KB'],['Additional_Conditions.pdf','298 KB']];
export const requirements = (t: Tender) => [['Tender number',t.no,'p.1'],['Submission deadline',t.deadline,'p.2'],['EMD amount','₹50,000','p.3'],['Tender fee','₹2,500','p.3'],['Minimum turnover','₹2 crore average, last 3 years','p.4'],['Experience','3 similar works in 5 years','p.4'],['Certificates','PAN, GST, Registration, Completion','p.5']];
export type Status = 'Pass' | 'Fail' | 'Missing' | 'Check Manually';
export const matches: [string,string,Status,string,string][] = [
 ['PAN Certificate','PAN Certificate','Pass','Name matches firm profile','None'],
 ['GST Registration','GST Registration Certificate','Pass','GSTIN matches, status shown active on certificate','None'],
 ['Work Experience','Previous Work Orders','Check Manually','Similarity of one work order is unclear','Verify scope of work'],
 ['Financial Turnover','Financial Turnover Certificate','Pass','Stated average is above ₹2 crore','Confirm CA signature'],
 ['Completion Certificate','No document','Missing','No certificate for the latest work order','Upload certificate'],
];
