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
original GIF externally. On iOS supported footage opens in the exercise view.
The built-in illustrations work offline. The dynamic mobility and forearm
plank screens also link to public-domain DVIDS demonstrations for
[arm circles](https://www.dvidshub.net/video/551356/arm-circles) and
[the plank](https://www.dvidshub.net/video/871026/plank-instructional-video).
The appearance of Department of Defense visual information does not imply
DoD endorsement.

The jump, no-jump landing drill and knees-down side plank include links to the
original trainers' videos. They open externally. The built-in illustrations
remain available offline.


Additional footage from the CDC is in the U.S. public domain.
See [Step up](https://commons.wikimedia.org/wiki/File:Step_up-CDC_strength_training_for_older_adults.gif)
and [Toe stand](https://commons.wikimedia.org/wiki/File:Toe_stand-CDC_strength_training_for_older_adults.gif).
The nutrition dashboard displays a cropped [meal photo](https://commons.wikimedia.org/wiki/File:Chicken_%2B_Tofu_%2B_Vegetables_meal_(1).jpg)
by Ralff Nestor Nacor under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Athletic training plans

Full-body sessions begin with eight minutes of easy movement, dynamic mobility
and unloaded rehearsal. After that come landing practice or low-volume jumps,
strength work, muscle-building sets and timed isometrics. Conditioning sessions
also begin with easy movement and mobility. Every session reserves three minutes at the end for easy movement and gentle stretching. The workout player groups movements by phase and offers a Done action for review and saving.

- The [ACSM position stand](https://pubmed.ncbi.nlm.nih.gov/41843416/) supports
  resistance training for strength and muscle gain. Short starter sessions
  leave less room for weekly muscle-building volume.
- [Plyometric training research](https://pubmed.ncbi.nlm.nih.gov/31136014/)
  supports gains in jumping and sprint performance in healthy adults. The
  app starts with a small dose and provides a no-jump option.
- The [stretching review](https://pubmed.ncbi.nlm.nih.gov/26642915/) supports
  dynamic movement before explosive work and finds that prolonged static
  stretching can temporarily reduce performance.
- A [sports injury prevention review](https://pubmed.ncbi.nlm.nih.gov/24100287/)
  found more favorable results for strength and combined programs than for
  stretching alone. Hybrid.ai's own program has not been tested for injury outcomes.

## Athlete dashboard and appearance

Profile → Appearance switches between white/red Light and charcoal/lime Dark.
Today brings together training, meals, recovery and water. Progress shows recent
training, meal logging and optional photo comparisons. Water and photos are
stored on the current device. Existing workout and meal logs remain under the
signed-in Supabase account. Apple Health requires a native iOS development build
with a HealthKit integration and permission flow.

## Google sign-in

Email sign-in and signup are available by default. The Google button is behind
`EXPO_PUBLIC_GOOGLE_SIGN_IN=true`.

1. Create a Web application OAuth client in Google Auth Platform. Register
   `https://osgeutnplzfqfulxrqpl.supabase.co/auth/v1/callback` as its authorized redirect URI.
2. Enable the Google provider in Supabase using its client ID and secret. Keep
   the secret in Supabase. Add `hybridai://auth/callback` to Supabase's redirect allowlist.
3. Use a native Hybrid.ai development build with the registered `hybridai` scheme.
   A compatible WebCrypto implementation with secure randomness and SHA-256 is
   required before enabling the flag. The client refuses plain PKCE.
4. Verify signup, sign-in and cancellation with a Google test account before publishing.
