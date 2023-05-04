// Frontend utility component - Part 4
import React from 'react';

export const UtilityComponent4: React.FC = () => {
  return (
    <div className="utility-component-4">
      <h3>Utility Component 4</h3>
      <p>This is utility component number 4 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction4 = (data: any) => {
  return data ? data.toString() : 'No data';
};
