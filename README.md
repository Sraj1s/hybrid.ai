# Hybrid.ai

Expo application for hybrid athletic training, nutrition logging, and fitness education. Design: https://www.figma.com/design/9vZ9bPJlG2mFlPyyDhK7nX

## Run

```sh
npm ci
npm test
npm run typecheck
npx expo-doctor
npx expo start
```

Use a compatible Expo Go version or development build. Set
`EXPO_PUBLIC_SUPABASE_KEY` in a local environment file to the existing Supabase
project's publishable or anon key. Keep Gemini and Supabase service-role keys
out of the mobile app. Profile and workout logs use Supabase. Nutrition targets
are stored on-device. The automated coach tests mock Supabase and Gemini.

## Exercise footage

The player offers [Squats.gif](https://commons.wikimedia.org/wiki/File:Squats.gif)
and [Pushups.gif](https://commons.wikimedia.org/wiki/File:Pushups.gif) by
Wensceslao under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
The files are unmodified and streamed from Wikimedia Commons. Android opens the
original GIF externally. The built-in illustrations work offline.

Additional footage from the CDC is in the U.S. public domain.
See [Step up](https://commons.wikimedia.org/wiki/File:Step_up-CDC_strength_training_for_older_adults.gif)
and [Toe stand](https://commons.wikimedia.org/wiki/File:Toe_stand-CDC_strength_training_for_older_adults.gif).
The nutrition dashboard displays a cropped [meal photo](https://commons.wikimedia.org/wiki/File:Chicken_%2B_Tofu_%2B_Vegetables_meal_(1).jpg)
by Ralff Nestor Nacor under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Athletic training plans

Full-body sessions begin with low-volume power practice, followed by strength
and hypertrophy work and timed isometrics. Beginners use a no-jump landing
drill. The strength and power structure is informed by the [ACSM resistance
training position stand](https://pubmed.ncbi.nlm.nih.gov/41843416/).
