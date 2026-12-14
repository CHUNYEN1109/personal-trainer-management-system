"use client";

import { useEffect, useState } from "react";
import {
  EmptyState,
  FormMessage,
  PageHeader,
  PageStatus,
  Panel,
  TrophyPlate,
} from "@/components/ui";
import { getClientTrophies, Trophy } from "@/lib/api/api";
import { formatDate } from "@/lib/status";

const milestones = [
  { type: "FIRST_SESSION_COMPLETED", title: "First session", hint: "Complete 1 session" },
  { type: "FIVE_SESSIONS_COMPLETED", title: "Five sessions", hint: "Complete 5 sessions" },
  { type: "TEN_SESSIONS_COMPLETED", title: "Ten sessions", hint: "Complete 10 sessions" },
  { type: "FIRST_PROGRESS_RECORDED", title: "First check-in", hint: "Have your progress recorded" },
];

export default function ClientTrophiesPage() {
  const [trophies, setTrophies] = useState<Trophy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  function getToken(): string | null {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem("authToken");
  }

  useEffect(() => {
    let isMounted = true;

    async function loadTrophies() {
      try {
        const token = getToken();

        if (!token) {
          if (isMounted) {
            setError("Sign in as a client to see your trophies.");
          }
          return;
        }

        const data = await getClientTrophies(token);

        if (isMounted) {
          setTrophies(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error ? error.message : "Couldn't load your trophies. Refresh to try again.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadTrophies();

    return () => {
      isMounted = false;
    };
  }, []);

  const earnedTypes = new Set(trophies.map((trophy) => trophy.type));
  const nextMilestones = milestones.filter((milestone) => !earnedTypes.has(milestone.type));

  return (
    <div>
      <PageHeader
        title="Trophies"
        description="Milestones you've reached with your trainer. They're awarded automatically."
      />

      {isLoading ? (
        <PageStatus message="Loading your trophies…" />
      ) : error ? (
        <FormMessage variant="error" message={error} />
      ) : (
        <div className="space-y-10">
          {trophies.length === 0 ? (
            <Panel>
              <EmptyState
                title="No trophies yet"
                description="Complete your first session or have your progress recorded to earn one."
              />
            </Panel>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trophies.map((trophy) => (
                <Panel as="article" key={trophy.id} className="flex flex-col items-start p-6">
                  <TrophyPlate trophy={trophy} />
                  <h2 className="mt-5 text-[19px] font-semibold">{trophy.title}</h2>
                  <p className="mt-1 text-[14px] text-ink-soft">{trophy.description}</p>
                  <p className="mt-auto pt-4 text-[13px] text-ink-soft">
                    Earned {formatDate(trophy.awardedAt)}
                  </p>
                </Panel>
              ))}
            </ul>
          )}

          {nextMilestones.length > 0 && (
            <section>
              <h2 className="text-[19px] font-semibold">Still to earn</h2>
              <ul className="mt-4 flex flex-wrap gap-6">
                {nextMilestones.map((milestone) => (
                  <li key={milestone.type} className="flex items-center gap-3">
                    <TrophyPlate trophy={{ type: milestone.type }} size="sm" locked />
                    <span>
                      <span className="block font-semibold">{milestone.title}</span>
                      <span className="text-[13px] text-ink-soft">{milestone.hint}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
