# V2RayStore — Google Sheets Edition

Backend API:
https://script.google.com/macros/s/AKfycbzNMRMUD8oHw5p4QiXVErBMJQopPcxjjyPpxNMP3D8lleartKuCG4xr8siBUMgmx0BEMg/exec

## Setup
1. Keep your Google Sheet tabs exactly:
Users, Packages, Orders, Configs, Settings.
2. Put the `Code.gs` from the previous step into Apps Script.
3. Deploy as Web app → Execute as Me → Anyone.
4. The website already contains the deployed API URL.
5. Upload these files to GitHub Pages or Netlify.

## Admin
Put these in the Settings sheet:
ADMIN_EMAIL | your@email.com
ADMIN_PASSWORD | a strong password

Open `admin.html`.

## Payment proof
This simple version stores a payment-proof URL. For a real file upload, upload the image/PDF to Google Drive and paste its share link into the order form. A later version can add a dedicated Google Drive upload endpoint.

## Security
This starter uses a Google Apps Script backend and Google Sheet. Do not publish private API keys or bot tokens in frontend files.
