// Frontend utility component - Part 8
import React from 'react';

export const UtilityComponent8: React.FC = () => {
  return (
    <div className="utility-component-8">
      <h3>Utility Component 8</h3>
      <p>This is utility component number 8 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction8 = (data: any) => {
  return data ? data.toString() : 'No data';
};
