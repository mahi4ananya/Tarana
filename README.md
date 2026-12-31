# तराना (Tarana)
 
**हर रिकॉर्ड का अपना ठिकाना** (a place for every record)
 
**Team:** CounterCtrl  
**Theme:** Arrakis Pulse – The Spice & Sand Protocol
 
[Live prototype](https://tarana-record.vercel.app) · [Demo video](https://drive.google.com/file/d/12yKlrTgch0fd9pCOFbs-vV83EIU5-bh9/view?usp=sharing)
 
## The problem
 
On Arrakis, losing spice means losing survival. Our spice is money, and it drains quietly: AutoPays that keep debiting, wrong amounts and unknown receivers.
 
## Our solution
 
Tarana is a browser-based record vault. Inside it, **Tarana Guard** checks each simulated bank SMS against your AutoPay list, explains what it found and helps you act.
 
| Guard flags | Meaning |
|---|---|
| Not in your list | An unknown receiver took money |
| Already cancelled | A debit arrived after the AutoPay was cancelled |
| Wrong amount | The debit differs from your AutoPay amount |
| AutoPay still ON | You cancelled the service, but not its AutoPay |
 
## Try it in one minute
 
1. Open **GUARD**, then **Open DemoPay**. Click **Reset** first if you have tried it before.
2. In DemoPay, click **Cancel** next to Netflix.
3. Return to GUARD and click **Receive bank SMS**.
 
| Message | Expected result |
|---|---|
| Netflix ₹649 | Flagged: AutoPay was cancelled |
| Spotify ₹119 | Correct |
| QuickCash Club ₹499 | Flagged: not in your list |
 
If you leave both AutoPays on, Guard instead shows a planted wrong amount for Spotify.
 
For flagged debits, **Report fraud** drafts a message to your bank and points to 1930 and cybercrime.gov.in.
 
## Also in the vault
 
- Overview, documents, products, subscriptions, financial records and reminders (sample data)
- Search, filters, document previews and product passport downloads
- Animated vault entry in SVG and CSS, with skip and reduced-motion support
 
## How it works
 
| File | Role |
|---|---|
| `autopay.js` | Simulated SMS and AutoPay checks |
| `dp-data.js` | AutoPay list shared with DemoPay (`localStorage`) |
| `fraud.js` | Rule-based risk scoring; labels new financial records |
| `demo-controls.js` | Demo records (`sessionStorage`) |
| `vault-scene.js` | Vault animation |
 
Built with HTML, CSS, JavaScript and SVG. No backend and no API.
 
## Run locally
 
```bash
git clone https://github.com/mahi4ananya/Tarana-Smart-Record.git
cd Tarana-Smart-Record
python -m http.server 8000
```
 
Open `http://localhost:8000`, click **UNLOCK YOUR VAULT**, and sign in with any valid email and a demo password.
 
## Demo limits
 
- All bank messages and records are simulated. Please use sample information only.
- No credentials, files or payment information are sent to a server.
- Fonts and some images load from external sites.
 
## Next steps
 
- A Guard screen for the full risk rules, with reasons
- Invoice matching linked to the document vault
- Secure login, encrypted storage and consent-based bank links
 
