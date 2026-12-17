# Kidora — Every Scan Tells a Story

## Submission details

- **Category:** `#social-good`
- **Live app:** https://main.d3oejm1wm4ebor.amplifyapp.com/
- **Source code and README:** https://github.com/linnmyatmaung/Kidora
- **Demo video:** https://www.youtube.com/watch?v=Jv4sotKvMVg


## Problem

Many children learn passively through traditional lessons that are mostly focused on textbooks, memorization, and following instructions instead of investigating the world around them. This approach can make everyday objects and animals feel disconnected from the classroom, so children may not have the opportunity to discover, ask questions, or explore topics through direct experience.

It is also not always easy for children to receive an immediate, age-appropriate explanation of what they see. A pencil, chocolate bar, butterfly, or frog can lead to questions about materials, life cycles, and the natural world, but traditional resources may require searching, adult support, or extra reading at exactly the moment curiosity appears.

Kidora turns this passive moment into active learning. A child can scan or manually select an item, follow a short visual learning journey, and receive one memorable fact such as how these objects are make or the animals' life cycles. The experience remains useful even when a camera is unavailable or an image is unclear.

## Solution

Kidora is a mobile-first STEM learning app that turns an everyday sight into a short educational story that explains how an object is made or how an animal grows.

The app includes:

- Camera-based and manual item selection
- Object and animal detection
- Child-friendly educational journeys
- Bundled and generated educational video 
- Discovery history and collection progress
- Badges and theme selection

## How it works

Kidora uses a two-agent AI pipeline:

1. **First AI agent — object and animal detection:** The app sends the camera image to an OpenRouter model through a server route. The agent identifies the supported object or animal. A fallback model handles rate limits, and manual selection is available when detection is uncertain.
2. **Second AI agent — educational video generation:** After an item is identified, a separate AWS Lambda worker invokes the OpenRouter video model to create a short, child-friendly educational animation.

The Next.js app runs on AWS Amplify. The Lambda worker handles slow generation outside the interactive scanning request. It stores generated MP4 files and job state in private Amazon S3 and uses short-lived signed URLs for secure playback.

## AI-video generation and innovation: reusable video library

Our main innovation is that Kidora is designed to reuse educational videos rather than generate the same content repeatedly.

The ten demo items use bundled sample videos, so these demonstrations do not need a new AI generation. For a new item, Kidora checks the private S3 video library for an existing MP4 with the item's ID:

- **Video exists:** return the stored video immediately.
- **Video does not exist:** start one asynchronous generation job with the second AI agent.
- **Generation completes:** store the MP4 and job state in S3.
- **Later requests:** reuse the same S3 entry instead of repeating AI generation.

This cached-video approach reduces repeated AI token usage and generation charges. It also makes video playback faster for repeated scans and keeps long-running generation work outside the browser and interactive Next.js request.


## What I learned

An engaging educational scan needs more than accurate classification. A clear fallback, short explanations, age-appropriate visuals, and a reason to keep exploring also matter.

A practical lesson from this build is to move work that may take minutes into a background job instead of keeping a web request open. The app reports job status while Lambda generates the clip, then serves the completed asset from private storage. AWS service boundaries and permissions must be verified; a working local app does not prove that the deployed role can invoke the worker or access the correct S3 objects.

Kidora is intended to support informal STEM learning. It has not yet measured educational outcomes or demonstrated impact in a specific underserved community.

The current operating cost has **not yet been measured**, so it is not presented as a dollar estimate. Actual cost depends on AWS Amplify usage, Lambda runtime and requests, S3 storage and transfers, and OpenRouter image and video model usage. AI video generation is the most visible variable cost.



## Demo objects and animals

These are the ten items currently supported by the app:

| Type   | Demo      |
| ------ | --------- |
| Object | Chair     |
| Object | Pencil    |
| Object | Notebook  |
| Object | Chocolate |
| Object | Shoes     |
| Animal | Butterfly |
| Animal | Frog      |
| Animal | Bee       |
| Animal | Ladybug   |
| Animal | Spider    |
