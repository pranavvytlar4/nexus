"use client";
import React from 'react';
import styled from 'styled-components';

interface RadioProps {
  activeTab?: string;
  onChange?: (tab: string) => void;
}

const Radio = ({ activeTab, onChange }: RadioProps) => {
  const tabs = [
    { id: 'features', label: 'Features' },
    { id: 'commands', label: 'Commands' },
    { id: 'docs', label: 'Docs' },
    { id: 'premium', label: 'Premium' }
  ];

  return (
    <StyledWrapper>
      <div className="glass-radio-group">
        {tabs.map((tab) => (
          <React.Fragment key={tab.id}>
            <input
              type="radio"
              name="nav-plan"
              id={`glass-${tab.id}`}
              checked={activeTab === tab.id}
              onChange={() => onChange?.(tab.id)}
            />
            <label htmlFor={`glass-${tab.id}`}>{tab.label}</label>
          </React.Fragment>
        ))}
        <div className="glass-glider" />
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .glass-radio-group {
    --bg: rgba(255, 255, 255, 0.03);
    --text: #a1a1aa;

    display: flex;
    position: relative;
    background: var(--bg);
    border-radius: 9999px;
    border: 1px solid rgba(255, 255, 255, 0.06);
    backdrop-filter: blur(12px);
    box-shadow:
      inset 1px 1px 4px rgba(255, 255, 255, 0.05),
      inset -1px -1px 6px rgba(0, 0, 0, 0.2),
      0 4px 12px rgba(0, 0, 0, 0.15);
    overflow: hidden;
    width: fit-content;
    padding: 2px;
  }

  .glass-radio-group input {
    display: none;
  }

  .glass-radio-group label {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 90px;
    font-size: 13px;
    padding: 0.5rem 1.2rem;
    cursor: pointer;
    font-weight: 500;
    letter-spacing: 0.3px;
    color: var(--text);
    position: relative;
    z-index: 2;
    transition: color 0.3s ease-in-out;
  }

  .glass-radio-group label:hover {
    color: white;
  }

  .glass-radio-group input:checked + label {
    color: #fff;
    font-weight: 600;
  }

  .glass-glider {
    position: absolute;
    top: 2px;
    bottom: 2px;
    width: calc((100% - 4px) / 4);
    border-radius: 9999px;
    z-index: 1;
    transition:
      transform 0.4s cubic-bezier(0.25, 1, 0.5, 1),
      background 0.3s ease-in-out,
      box-shadow 0.3s ease-in-out;
  }

  /* Features */
  #glass-features:checked ~ .glass-glider {
    transform: translateX(0%);
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.4));
    box-shadow:
      0 0 12px rgba(139, 92, 246, 0.3),
      0 0 6px rgba(255, 255, 255, 0.1) inset;
  }

  /* Commands */
  #glass-commands:checked ~ .glass-glider {
    transform: translateX(100%);
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.4));
    box-shadow:
      0 0 12px rgba(139, 92, 246, 0.3),
      0 0 6px rgba(255, 255, 255, 0.1) inset;
  }

  /* Docs */
  #glass-docs:checked ~ .glass-glider {
    transform: translateX(200%);
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.4));
    box-shadow:
      0 0 12px rgba(139, 92, 246, 0.3),
      0 0 6px rgba(255, 255, 255, 0.1) inset;
  }

  /* Premium */
  #glass-premium:checked ~ .glass-glider {
    transform: translateX(300%);
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(139, 92, 246, 0.4));
    box-shadow:
      0 0 12px rgba(139, 92, 246, 0.3),
      0 0 6px rgba(255, 255, 255, 0.1) inset;
  }
`;

export default Radio;
