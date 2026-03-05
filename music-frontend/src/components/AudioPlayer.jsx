import { useRef, useState } from "react";

const songs = [
  "http://localhost:9090/songs/Jeene%20Laga%20Hoon.mp3",
  "http://localhost:9090/songs/Pardesiya.mp3",
  "http://localhost:9090/songs/Saiyaara.mp3"
];

export default function AudioPlayer() {
  const audioRef = useRef(null);
  const [index, setIndex] = useState(0);

  const play = () => audioRef.current.play();
  const pause = () => audioRef.current.pause();

  const next = () => {
    const i = (index + 1) % songs.length;
    setIndex(i);
    audioRef.current.src = songs[i];
    audioRef.current.play();
  };

  const prev = () => {
    const i = (index - 1 + songs.length) % songs.length;
    setIndex(i);
    audioRef.current.src = songs[i];
    audioRef.current.play();
  };

  return (
    <div style={{ padding: 20 }}>
      <audio ref={audioRef} src={songs[index]} />
      <button onClick={prev}>⏮</button>
      <button onClick={play}>▶</button>
      <button onClick={pause}>⏸</button>
      <button onClick={next}>⏭</button>
    </div>
  );
}
