# AI Learning Assistant – AI Module

## Overview

This module provides AI-powered features for a personalized learning assistant.

## Features

* Personalized AI tutor
* Placement assessment quiz generation
* Student level evaluation
* Personalized 7-day learning roadmap
* Practice quiz generation
* Practice answer evaluation

## Folder Structure

* `AI/` – Python AI modules
* `requirements.txt` – Required Python libraries
* `.env.example` – Example environment configuration

## Setup

1. Install dependencies:
   `pip install -r requirements.txt`

2. Create a `.env` file in the project root.

3. Add your Gemini API key:
   `GEMINI_API_KEY=your_api_key_here`

## Integration

The backend can import the functions from the AI modules and expose them through FastAPI endpoints.

`main.py` is a terminal-based demo. For backend integration, import the individual functions instead.

## Important

Do not share the actual `.env` file or Gemini API key.
