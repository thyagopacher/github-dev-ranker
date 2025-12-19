
import React from 'react';
import { SkillScore } from '../types';
import ProgressBar from './ProgressBar';

interface CategoryCardProps {
  title: string;
  skills: SkillScore[];
  icon: React.ReactNode;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ title, skills, icon }) => {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-slate-800 rounded-lg text-slate-300">
          {icon}
        </div>
        <h3 className="font-semibold text-slate-200">{title}</h3>
      </div>
      
      {skills.length > 0 ? (
        skills.map((skill, idx) => (
          // Fix: Removed colorClass prop as it is not defined in ProgressBarProps and ProgressBar manages its own colors based on score
          <ProgressBar 
            key={idx} 
            label={skill.name} 
            score={skill.score} 
            description={skill.description}
          />
        ))
      ) : (
        <p className="text-sm text-slate-500 py-4 italic text-center">No significant data detected.</p>
      )}
    </div>
  );
};

export default CategoryCard;
