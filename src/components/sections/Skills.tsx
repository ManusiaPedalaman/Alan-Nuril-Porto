import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { SkillCategory } from '@/types/portfolio';

export function Skills() {
  const skillCategories: SkillCategory[] = [
    {
      title: 'Frontend Engineering',
      skills: [
        { name: 'Next.js 14/15', level: 'Expert' },
        { name: 'React.js', level: 'Expert' },
        { name: 'TypeScript', level: 'Advanced' },
        { name: 'CSS3 / Modern Layouts', level: 'Expert' },
        { name: 'State Management', level: 'Advanced' },
      ],
    },
    {
      title: 'Backend & APIs',
      skills: [
        { name: 'Node.js Runtime', level: 'Advanced' },
        { name: 'REST & GraphQL APIs', level: 'Advanced' },
        { name: 'PostgreSQL / Prisma', level: 'Intermediate' },
        { name: 'Serverless Functions', level: 'Advanced' },
        { name: 'Redis Caching', level: 'Intermediate' },
      ],
    },
    {
      title: 'Security & DevOps',
      skills: [
        { name: 'App Security (OWASP Top 10)', level: 'Advanced' },
        { name: 'Content Security Policy (CSP)', level: 'Expert' },
        { name: 'Rate Limiting & Anti-DDoS', level: 'Advanced' },
        { name: 'Docker Containerization', level: 'Intermediate' },
        { name: 'CI/CD Pipelines & Git', level: 'Advanced' },
      ],
    },
  ];

  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-badge">Kompetensi Teknis</div>
          <h2 className="section-title">Keahlian &amp; Stack Teknologi</h2>
          <p className="section-subtitle">
            Kumpulan teknologi dan metodologi yang saya kuasai untuk membangun aplikasi handal dari hulu ke hilir.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.75rem' }}>
          {skillCategories.map((cat, idx) => (
            <Card key={idx} interactive>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
                {cat.title}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {cat.skills.map((skill, sIdx) => (
                  <div
                    key={sIdx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.5rem 0',
                      borderBottom: sIdx === cat.skills.length - 1 ? 'none' : '1px solid var(--border-subtle)',
                    }}
                  >
                    <span style={{ fontWeight: 500, fontSize: '0.95rem' }}>{skill.name}</span>
                    <Badge variant={skill.level === 'Expert' ? 'cyan' : skill.level === 'Advanced' ? 'indigo' : 'emerald'}>
                      {skill.level}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
