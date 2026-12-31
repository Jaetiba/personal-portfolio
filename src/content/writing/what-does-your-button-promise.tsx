import { Figure, Messages, Question, Reading } from "@/components/writing/article-parts";
import { BehindTheButton } from "@/components/writing/behind-the-button";
import { FloorPlan } from "@/components/writing/floor-plan";
import { ScreenAnswers } from "@/components/writing/screen-answers";
import { ScreenFlow } from "@/components/writing/screen-flow";
import { EnvelopePicture, FlatsPicture, HousePicture, TimesPicture } from "@/components/writing/screen-pictures";
import type { Article } from "@/lib/writing";

export const article: Article = {
  title: "What does your button promise?",
  intro: "Before you design 20 screens, check what one button promises.",
  teaser: "A quick test for any button, using a rental app.",
  description: "Before you design 20 screens, check what one button promises. A quick test for any button, using a rental app.",
  added: "2026-12-31",
  previewAlt: "What does your button promise? Below the words, a Book a viewing button on a floor plan.",

  opening: ({ still }) => <FloorPlan still={still} label="Book a viewing" pressed="Request sent" reply="Wait. So is it booked or not?" />,

  body: (
    <>
      <Reading>
        <p>Before I design a screen, I put myself in the user’s shoes. So come with me for a minute.</p>
        <p>
          You’re looking for a flat. You find one you like, tap “Book a viewing” and pick Saturday at 10. On Saturday you wake up early, get
          dressed and cross town. Then you send the agent a message.
        </p>
      </Reading>

      <Figure>
        <Messages
          messages={[
            { from: "me", name: "You", text: "I’m outside. Which flat is it?" },
            { from: "them", name: "The agent", text: "Oh, I haven’t confirmed that time. I’m still at another viewing." },
          ]}
        />
      </Figure>

      <Reading>
        <p>Nobody lied to you. All the app did was send the agent a request. But the button said “Book”, so you thought it was booked.</p>
        <h2>Why designers keep getting this wrong</h2>
        <p>I think it’s because we normally just focus on the UI. We choose the colour, the size and the corners, then we type a word that fits.</p>
        <p>
          What we don’t focus on is the operational side of the product. Who gets the request? What do they have to do with it? What happens if
          they do nothing?
        </p>
        <p>
          A button can only promise what happens behind it. So before you name this one, ask your developer what happens the moment a renter picks
          a time. There are two possible answers, and each one needs a different button.
        </p>
      </Reading>

      <Figure wide caption="Tap each button to see what happens behind it.">
        <BehindTheButton
          sides={[
            {
              button: "Book a viewing",
              steps: [
                { who: "The app", does: "Reserves Saturday at 10" },
                { who: "The agent", does: "Finds it in their calendar" },
              ],
              result: "You can leave the house",
            },
            {
              button: "Request a viewing",
              steps: [
                { who: "The app", does: "Sends the agent a request" },
                { who: "The agent", does: "Still has to say yes" },
              ],
              result: "Stay home until they reply",
            },
          ]}
        />
      </Figure>

      <Reading>
        <h2>UX is like a story</h2>
        <p>
          You have to carry the user along through the entire flow of thought. If one button loses them, they stop following the story and start
          guessing.
        </p>
        <p>
          So when I name a button, I don’t check that one screen. I check the flow. The person came to achieve something, and every button either
          takes them to the next page or finishes the job. Each one should tell them what comes next, or what pressing it will do.
        </p>
        <p>Here’s the same rental app twice. Read only the buttons, from the first screen to the last.</p>
      </Reading>

      <Figure wide>
        <ScreenFlow
          label="Four screens of a rental app"
          versions={[
            { name: "Vague buttons", caption: "“Continue. Next. Submit. OK.” These could belong to any app in the world." },
            { name: "Clear buttons", caption: "“See 12 flats. Choose a viewing time. Request Saturday, 10 am. See my request.” Now it tells a story." },
          ]}
          screens={[
            { picture: <FlatsPicture />, title: "Find a flat", detail: "Two bedrooms in Yaba", buttons: ["Continue", "See 12 flats"] },
            { picture: <HousePicture />, title: "A flat you like", detail: "Second floor, quiet street", buttons: ["Next", "Choose a viewing time"] },
            { picture: <TimesPicture />, title: "Pick a time", detail: "Saturday, 10 am", buttons: ["Submit", "Request Saturday, 10 am"] },
            { picture: <EnvelopePicture />, title: "Request sent", detail: "The agent needs to confirm", buttons: ["OK", "See my request"] },
          ]}
        />
      </Figure>

      <Reading>
        <h2>The story doesn’t stop at the tap</h2>
        <p>
          Say the agent does have to approve it. You’ve tapped “Request a viewing”, and now you’re waiting. A spinning icon doesn’t help you,
          because you have three questions. The next screen should answer all of them.
        </p>
      </Reading>

      <Figure wide>
        <ScreenAnswers
          states={[
            {
              name: "While you wait",
              rows: [
                { question: "What just happened?", answer: { dot: "waiting", title: "Request sent", detail: "Saturday at 10 am" } },
                { question: "Whose turn is it?", answer: { title: "The agent needs to confirm", detail: "It isn’t booked yet" } },
                { question: "How will I know?", answer: { title: "We’ll email you", detail: "As soon as they reply" } },
              ],
            },
            {
              name: "If nobody replies",
              rows: [
                { question: "What just happened?", answer: { dot: "over", title: "Request expired", detail: "Saturday at 10 am" } },
                { question: "Did I do something wrong?", answer: { title: "The agent didn’t confirm", detail: "We’ve kept your details" } },
                { question: "What can I do now?", answer: { button: "Choose another time" } },
              ],
            },
          ]}
        />
      </Figure>

      <Reading>
        <p>
          The second screen is the one people forget. Agree with your team on when a request expires. When it does, keep the flat and the renter’s
          details in place, so they can pick another time without starting again.
        </p>
        <h2>Test it with one question</h2>
        <p>You don’t need a big study for this. Show someone the waiting screen and ask them:</p>
      </Reading>

      <Question>“It’s Saturday at 9. Are you leaving the house?”</Question>

      <Reading>
        <p>
          If they say yes and the agent hasn’t confirmed, something on that screen promised too much. Ask what gave them that impression, fix it
          and ask someone else.
        </p>
        <p>
          Then try it on your own product. Pick one button, ask someone to tap it, and have them finish this sentence: “Now that I’ve tapped it…”
        </p>
        <p>If their ending doesn’t match yours, change the button or change the flow.</p>
      </Reading>
    </>
  ),
};
