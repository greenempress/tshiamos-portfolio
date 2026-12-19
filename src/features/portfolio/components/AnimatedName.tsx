export function AnimatedName({ text }: { text: string }) {
  let position = 0

  return (
    <h1 aria-label={text} className="hero-name" id="welcome-heading">
      {text.split(' ').map((word, wordIndex) => (
        <span aria-hidden="true" className="name-word" key={wordIndex}>
          {Array.from(word).map((letter, letterIndex) => (
            <span key={letterIndex} style={{ animationDelay: `${position++ * 45}ms` }}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}
