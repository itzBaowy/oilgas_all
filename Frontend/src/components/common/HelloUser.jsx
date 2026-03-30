import React, { useState, useRef, useEffect } from "react";
import { 
  Sun, 
  Coffee, 
  Dumbbell, 
  Moon, 
  MoonStar 
} from "lucide-react";
import { useUserStore } from "@/store/UserStore";
import styled, { keyframes } from "styled-components";
import THearthBurst from "@/Effects/tHearthBurst";

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const popKeyframes = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.15); }
  100% { transform: scale(1); }
`;

const WelcomeText = styled.span`
  color: #0f172a !important;
  .dark & { color: #ffffff !important; }
`;

const RainbowText = styled.span`
  background: linear-gradient(to right, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8b00ff);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: ${gradientAnimation} 3s linear infinite;
  font-weight: 900;
  display: inline-block;
  cursor: pointer;
  user-select: none;
  transition: transform 0.2s;
  /* Cho phép wrap thay vì tràn ngang */
  word-break: break-word;
  overflow-wrap: anywhere;

  &.clicking {
    animation: ${gradientAnimation} 3s linear infinite, ${popKeyframes} 0.4s ease-out;
  }
`;

const getGreetingByTime = () => {
  const hour = new Date().getHours();
  if (hour >= 5  && hour <= 8)  return { text: "Good Early Morning", icon: Sun };
  if (hour >= 8  && hour <= 11) return { text: "Good Morning",       icon: Sun };
  if (hour >= 12 && hour <= 13) return { text: "Good Day",           icon: Coffee };
  if (hour >= 13 && hour <= 17) return { text: "Good Afternoon",     icon: Dumbbell };
  if (hour >= 18 && hour <= 21) return { text: "Good Evening",       icon: Moon };
  return                               { text: "Good Late Night",    icon: MoonStar };
};

const HelloUser = ({ className = "" }) => {
  const user = useUserStore((state) => state.user);
  const [isClicking, setIsClicking] = useState(false);

  const initial = getGreetingByTime();
  const [greeting, setGreeting]         = useState(initial.text);
  const [greetingIcon, setGreetingIcon] = useState(initial.icon);
  const nameRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const { text, icon } = getGreetingByTime();
      setGreeting(text);
      setGreetingIcon(icon);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleClick = (event) => {
    setIsClicking(true);
    if (window.triggerHearthBurst) {
      window.triggerHearthBurst(event.clientX, event.clientY);
    }
    setTimeout(() => setIsClicking(false), 400);
  };

  if (!user) return null;

  const IconComponent = greetingIcon;

  return (
    <div className={`bg-transparent p-0 mt-2 w-full ${className}`}>
      <THearthBurst />

      <h2
        className="font-extrabold tracking-tight"
        style={{
          fontSize: "clamp(1.5rem, 5vw, 2.25rem)", /* tự co từ 24px → 36px theo viewport */
          lineHeight: 1.2,
          display: "flex",
          flexWrap: "wrap",        /* wrap xuống dòng khi hẹp */
          alignItems: "baseline",
          gap: "8px",
        }}
      >
        {/* Greeting + icon */}
        <span style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "nowrap" }}>
          {IconComponent && (
            <IconComponent
              size={32}
              className="text-yellow-500 animate-bounce"
              strokeWidth={1.5}
              style={{ flexShrink: 0 }}
            />
          )}
          <WelcomeText>{greeting},</WelcomeText>
        </span>

        {/* Tên user — wrap nếu cần */}
        <RainbowText
          ref={nameRef}
          className={isClicking ? "clicking" : ""}
          onClick={handleClick}
        >
          {user.fullName}!
        </RainbowText>
      </h2>
    </div>
  );
};

export default HelloUser;