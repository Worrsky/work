import type { Judge } from "../../shared/types";
import { cls } from "../lib/utils";
import { Mic, UserCircle2, FlaskConical, Search, AlertTriangle } from "lucide-react";

const iconMap = {
  academic: UserCircle2,
  applied: FlaskConical,
  rigorous: Search,
  skeptical: AlertTriangle,
};

export default function JudgeAvatar({
  judge,
  active,
  size = 44,
  showGlow = false,
}: {
  judge: Judge;
  active?: boolean;
  size?: number;
  showGlow?: boolean;
}) {
  const Icon = iconMap[judge.id] ?? Mic;
  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        className={cls(
          "rounded-full flex items-center justify-center text-white font-semibold transition-all",
          showGlow && "shadow-glow",
          active && "scale-105",
        )}
        style={{
          width: size,
          height: size,
          background: `linear-gradient(135deg, ${judge.color}, ${judge.color}dd)`,
          fontSize: size * 0.4,
        }}
      >
        {judge.avatar}
      </div>
      {active && (
        <>
          <span
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white border-2"
            style={{ borderColor: judge.color }}
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white">
            <Icon
              className="w-3 h-3 absolute"
              style={{ color: judge.color, bottom: 2, right: 2 }}
            />
          </span>
        </>
      )}
    </div>
  );
}
