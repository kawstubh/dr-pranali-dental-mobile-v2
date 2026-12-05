# Oralyn Patient App

Oralyn Patient is the patient-facing mobile application for the Oralyn dental care platform. It connects patients with clinic services, appointment requests and approved communication workflows.

## Product scope

- Patient mobile experience
- Oralyn platform and clinic information
- Dental services catalogue
- Appointment request workflow
- WhatsApp, calling and Maps actions
- Dental-domain intelligence adapter contracts
- Patient-care planning contracts
- Doctor intelligence contracts (clinician-only)
- Clinical research and treatment research
- Product and supplier intelligence
- Practice and referral intelligence
- Clinician-review and patient-data authorization constraints

## Architecture

```
Oralyn Patient App
    |
    v
Dental Domain Adapter
    |
    v
Universal Intelligence Engine
    |
    v
Research / Reasoning / Evidence / Verification
    |
    v
Clinician Review
```

The architecture is designed to support future Scano integration when the required external API/device integration becomes available.

## Safety

This software is an AI-assisted clinical decision-support prototype/pilot, not an autonomous diagnostic or treatment system. Patient-facing features must not provide AI diagnosis or autonomous treatment recommendations. Clinical intelligence is restricted to authenticated Doctor workflows and requires clinician review.

Do not commit real patient records, credentials, API keys, private certificates, or other secrets to this repository.

## Development

Requirements: Node.js, npm and Expo tooling.

```bash
npm install
npx expo start
```

## API

The mobile client communicates with the Oralyn HTTPS API for appointment requests. Production credentials and secrets must remain outside source control.

## Disclaimer

This repository is provided for software development, demonstration and pilot purposes. Clinical workflows, patient data handling, regulatory requirements and deployment security must be reviewed before production use.

## Brand and app naming

The customer-facing app name is **Oralyn**. Use **Oralyn Patient** only where a distinct patient-app label is needed in technical inventories, app-store descriptions or release records. Do not use the former clinic name as the product or app brand.

## License

License terms should be selected before external commercial redistribution.
