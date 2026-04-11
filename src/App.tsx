import { useEffect } from "react";
import { useStore } from "./store/useStore";
import { setVoiceDefaults } from "./utils/speech";
import Home from "./components/Home";
import PracticeMode from "./components/PracticeMode";
import ReadingMode from "./components/ReadingMode";
import GamesMenu from "./components/GamesMenu";
import RewardsStore from "./components/RewardsStore";
import MissingLetter from "./components/games/MissingLetter";
import WordScramble from "./components/games/WordScramble";
import MatchTheWord from "./components/games/MatchTheWord";
import RainbowWrite from "./components/games/RainbowWrite";
import TraceTheWord from "./components/games/TraceTheWord";
import SpellingBee from "./components/games/SpellingBee";
import ParentLogin from "./components/parent/ParentLogin";
import ParentDashboard from "./components/parent/ParentDashboard";
import ParentUpload from "./components/parent/ParentUpload";
import ParentReview from "./components/parent/ParentReview";
import ParentLists from "./components/parent/ParentLists";
import ParentProgress from "./components/parent/ParentProgress";
import ParentRewards from "./components/parent/ParentRewards";
import ParentGrades from "./components/parent/ParentGrades";

export default function App() {
  const view = useStore((s) => s.view);
  const parentAuthed = useStore((s) => s.parentAuthed);
  const setView = useStore((s) => s.setView);
  const dyslexicFont = useStore((s) => s.settings.dyslexicFont);
  const voiceRate = useStore((s) => s.settings.voiceRate);
  const voiceName = useStore((s) => s.settings.voiceName);

  // Apply dyslexic font class to root
  useEffect(() => {
    document.body.classList.toggle("dyslexic", dyslexicFont);
  }, [dyslexicFont]);

  // Push parent voice settings into the speech module whenever they change
  useEffect(() => {
    setVoiceDefaults({
      rate: voiceRate,
      voiceName: voiceName ?? null,
    });
  }, [voiceRate, voiceName]);

  // Parent views: require auth (except login)
  const needsAuth =
    view.startsWith("parent") && view !== "parent-login";
  useEffect(() => {
    if (needsAuth && !parentAuthed) setView("parent-login");
  }, [needsAuth, parentAuthed, setView]);

  switch (view) {
    case "home":
      return <Home />;
    case "practice":
      return <PracticeMode />;
    case "reading":
      return <ReadingMode />;
    case "games":
      return <GamesMenu />;
    case "rewards":
      return <RewardsStore />;
    case "game-missing-letter":
      return <MissingLetter />;
    case "game-scramble":
      return <WordScramble />;
    case "game-match":
      return <MatchTheWord />;
    case "game-rainbow":
      return <RainbowWrite />;
    case "game-trace":
      return <TraceTheWord />;
    case "game-bee":
      return <SpellingBee />;
    case "parent-login":
      return <ParentLogin />;
    case "parent":
      return parentAuthed ? <ParentDashboard /> : <ParentLogin />;
    case "parent-upload":
      return parentAuthed ? <ParentUpload /> : <ParentLogin />;
    case "parent-review":
      return parentAuthed ? <ParentReview /> : <ParentLogin />;
    case "parent-lists":
      return parentAuthed ? <ParentLists /> : <ParentLogin />;
    case "parent-progress":
      return parentAuthed ? <ParentProgress /> : <ParentLogin />;
    case "parent-rewards":
      return parentAuthed ? <ParentRewards /> : <ParentLogin />;
    case "parent-grades":
      return parentAuthed ? <ParentGrades /> : <ParentLogin />;
    default:
      return <Home />;
  }
}
