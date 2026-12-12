"use client";

import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n";
import type { Project, ProjectId } from "./content";
import styles from "./about.module.css";

const destinations: Record<ProjectId, string> = {
  education: "products/edusense-ai",
  coaching: "contact",
  operations: "stridebrain",
};

const icons: Record<ProjectId, string> = {
  education: "M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20",
  coaching: "M5 13V16L9 13H16V3H2V13H5ZM10 16V18H15L19 21V18H22V8H19",
  operations: "M3 21V3H7L8 11L15 7V11L21 7V21ZM7 16H8M12 16H13M17 16H18",
};

function ProjectIcon({ id }: { id: ProjectId }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round">
      <path d={icons[id]} />
    </svg>
  );
}

type Props = { locale: Locale; projects: Project[]; label: string; sampleLabel: string };

export default function ProjectExplorer({ locale, projects, label, sampleLabel }: Props) {
  const [selected, setSelected] = useState<ProjectId>("education");

  useEffect(() => {
    // Read shareable links after hydration so the initial HTML always matches.
    function readProject() {
      const project = projects.find(({ id }) => window.location.hash === `#${id}`);
      if (project) setSelected(project.id);
    }
    readProject();
    window.addEventListener("hashchange", readProject);
    return () => window.removeEventListener("hashchange", readProject);
  }, [projects]);

  function select(id: ProjectId) {
    setSelected(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = projects.length;
    const move: Record<string, number> = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    };
    const target = projects[move[event.key]];
    if (!target) return;
    event.preventDefault();
    select(target.id);
    document.getElementById(target.id)?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className={styles.options} role="tablist" aria-label={label}>
        {projects.map(({ id, tab }, index) => (
          <button
            type="button"
            id={id}
            key={id}
            role="tab"
            aria-selected={selected === id}
            aria-controls={`panel-${id}`}
            tabIndex={selected === id ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <ProjectIcon id={id} />
            {tab}
          </button>
        ))}
      </div>
      {projects.map((project) => (
        <section
          className={styles.panel}
          key={project.id}
          id={`panel-${project.id}`}
          aria-labelledby={project.id}
          hidden={project.id !== selected}
          role="tabpanel"
          tabIndex={0}
        >
          <div className={styles.intro}>
            <p className={styles.label}>{project.category}</p>
            <h3>{project.title}</h3>
            <p>{project.body}</p>
            <Link className={styles.link} href={`/${locale}/${destinations[project.id]}`}>
              {project.label} <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className={styles.sample}>
            <div className={styles.bar}>
              <strong><ProjectIcon id={project.id} />{project.file}</strong>
              <span>{sampleLabel}</span>
            </div>
            <div className={styles.excerpt}>
              <p className={styles.question}>{project.question}</p>
              <p>{project.answer}</p>
              <details className={styles.evidence}>
                <summary>
                  {project.detail}
                  <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <div>
                  <b>{project.source}</b>
                  <p>{project.reveal}</p>
                </div>
              </details>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
