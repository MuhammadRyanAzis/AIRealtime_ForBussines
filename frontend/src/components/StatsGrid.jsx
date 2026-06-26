import React from 'react';
import StatCard from './StatCard';

export default function StatsGrid({ stats }) {
  return (
    <section className="stats-grid">
      {stats.map((item) => (
        <StatCard key={item.name} item={item} />
      ))}
    </section>
  );
}
