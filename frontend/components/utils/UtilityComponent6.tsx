// Frontend utility component - Part 6
import React from 'react';

export const UtilityComponent6: React.FC = () => {
  return (
    <div className="utility-component-6">
      <h3>Utility Component 6</h3>
      <p>This is utility component number 6 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction6 = (data: any) => {
  return data ? data.toString() : 'No data';
};
