import { Container } from "./ui";

export function Hero() {
  return (
    <section className="bg-burgundy text-cream">
      <Container className="py-20 md:py-24 lg:py-28">
        <h1 className="max-w-4xl font-serif text-[2.5rem] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[4rem]">
          I&rsquo;m Nifemi, a product designer who{" "}
          <em className="underline decoration-1 underline-offset-[0.14em]">
            shapes product direction
          </em>
        </h1>
        <p className="mt-6 max-w-xl text-base text-cream/80 md:text-lg">
          I design products that make complex decisions easier to understand and
          act on.
        </p>
      </Container>
    </section>
  );
}
