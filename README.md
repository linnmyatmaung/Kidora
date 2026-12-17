# Kidora — Every Scan Tells a Story

Kidora is a mobile-first STEM learning app for children. Scan a supported
everyday object or animal to explore how it is made or how it grows.

## Features

- Camera-based image capture with manual item selection as a fallback
- AI identification through OpenRouter, with a rate-limit fallback model
- Learning journeys, facts, nature tips, and animation playback
- Local discovery history, collection progress, badges, and theme selection
- Responsive mobile layout that remains centered and capped at 430px on larger screens

## Technology

- React, TypeScript, and Next.js
- Tailwind CSS and Motion
- OpenRouter for image detection and optional video generation
- Amazon S3 for generated video storage
- `react-webcam` for camera access

## Environment

Create `.env.local` from `.env.example`. Configure `OPENROUTER_API_KEY` for AI
image detection, plus `KIDORA_VIDEO_BUCKET` and `KIDORA_VIDEO_LAMBDA_ARN` for
generated-video caching and jobs. The model variables have defaults in the
server code and can be overridden with environment variables.

The image-detection route runs on Amplify's managed Next.js server compute. A
separate asynchronous Lambda handles video generation (which can take several
minutes). It stores generated videos and job state in a private S3 bucket; the
app returns short-lived signed URLs for playback. Do not expose the OpenRouter
key or AWS credentials in browser-visible variables.

## Deploy the video worker

1. In Systems Manager Parameter Store, create `/kidora/openrouter-api-key` as
   a `SecureString` containing your OpenRouter key.
2. From the project root, build and deploy the worker and its private S3 bucket:

   ```bash
   sam build --template-file lambda/video-generator/template.yaml
   sam deploy --config-file lambda/video-generator/samconfig.toml
   ```

   Pass `--guided` to `sam deploy` on first setup if you are not using the
   provided `samconfig.toml` defaults, and enter a globally unique bucket name
   when prompted. Keep the stack outputs `VideoBucketName` and
   `VideoGeneratorArn` for the Amplify setup.

3. In the Amplify app's server-compute IAM role, allow
   `lambda:InvokeFunction` on the worker ARN and `s3:GetObject` /
   `s3:PutObject` on `arn:aws:s3:::YOUR_BUCKET/videos/*` and
   `arn:aws:s3:::YOUR_BUCKET/jobs/*`.
4. Configure the Amplify environment variables: `OPENROUTER_API_KEY`,
   `KIDORA_VIDEO_BUCKET`, and `KIDORA_VIDEO_LAMBDA_ARN`. Amplify supplies
   `AWS_REGION` at runtime. Deploy the worker in the same AWS Region as the
   Amplify app. The Lambda worker fetches and decrypts its OpenRouter key from
   Parameter Store at runtime using its `ssm:GetParameter` IAM permission. To
   change the video model, set the `OpenRouterVideoModel` SAM parameter.

## Deploy the Next.js app to Amplify

The repository includes `amplify.jsonc`, which builds the Next.js app with the
AWS Amplify Next.js adapter. Push the project to GitHub, connect the repository
and branch in Amplify, and deploy. Amplify manages the website and its short
server routes; video work runs in the separate Lambda above.

## Development

```bash
npm install
npm run dev
```

For local AWS calls, use the AWS CLI credential chain (for example, an
`AWS_PROFILE` set to a profile with permission to invoke the video worker and
read/write the S3 bucket). Run the TypeScript check with:

```bash
npx tsc --noEmit
```
