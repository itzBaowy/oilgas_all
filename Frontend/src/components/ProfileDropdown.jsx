import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserStore } from "@/store/UserStore";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { useLogout } from "@/hooks/AuthHooks/useLogout";
import { useMusicStore } from "@/store/MusicStore";
import { User, Moon, Sun, Volume2, VolumeX, LogOut, Music2 } from "lucide-react";

export function DropdownMenuShortcuts({ children }) {
  const logout = useLogout();
  const user = useUserStore.getState().user;
  const navigate = useNavigate();

  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const { isMuted, toggleMute } = useMusicStore();

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>

      <DropdownMenuContent sideOffset={8} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-muted-foreground font-bold text-xs">
            My Account
          </DropdownMenuLabel>

          {/* PROFILE */}
          <DropdownMenuItem
            onClick={() => navigate(`/${user.role.toLowerCase()}/profile`)}
            className="gap-2 cursor-pointer"
          >
            <User size={15} className="text-muted-foreground" />
            Profile
          </DropdownMenuItem>

          {/* THEME TOGGLE */}
          <DropdownMenuItem
            onClick={toggleTheme}
            className="gap-2 cursor-pointer"
          >
            {theme === "light" ? (
              <Moon size={15} className="text-indigo-400" />
            ) : (
              <Sun size={15} className="text-amber-400" />
            )}
            {theme === "light" ? "Dark mode" : "Light mode"}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* MUSIC TOGGLE — custom styled row */}
        <div
          onClick={toggleMute}
          className="relative flex items-center gap-2 px-2 py-1.5 rounded-sm text-sm cursor-pointer select-none
            transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {/* Icon */}
          <Music2
            size={15}
            className={isMuted ? "text-muted-foreground" : "text-emerald-400"}
          />

          {/* Label */}
          <span className="flex-1">Background Music</span>

          {/* Toggle pill */}
          <div
            className={`
              relative w-9 h-5 rounded-full transition-colors duration-300 flex-shrink-0
              ${isMuted ? "bg-muted" : "bg-emerald-500"}
            `}
          >
            {/* Thumb */}
            <div
              className={`
                absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm
                transition-transform duration-300
                ${isMuted ? "translate-x-0.5" : "translate-x-[18px]"}
              `}
            />
            {/* Icon inside thumb */}
            <div
              className={`
                absolute inset-0 flex items-center
                transition-all duration-300
                ${isMuted ? "justify-end pr-0.5" : "justify-start pl-0.5"}
              `}
            >
              {isMuted ? (
                <VolumeX size={10} className="text-muted-foreground" />
              ) : (
                <Volume2 size={10} className="text-emerald-600" />
              )}
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* LOGOUT */}
        <DropdownMenuItem
          onClick={logout}
          className="gap-2 cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut size={15} />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
