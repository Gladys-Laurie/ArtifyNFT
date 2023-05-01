// Frontend utility component - Part 1
import React from 'react';

export const UtilityComponent1: React.FC = () => {
  return (
    <div className="utility-component-1">
      <h3>Utility Component 1</h3>
      <p>This is utility component number 1 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction1 = (data: any) => {
  return data ? data.toString() : 'No data';
};
