// Frontend utility component - Part 3
import React from 'react';

export const UtilityComponent3: React.FC = () => {
  return (
    <div className="utility-component-3">
      <h3>Utility Component 3</h3>
      <p>This is utility component number 3 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction3 = (data: any) => {
  return data ? data.toString() : 'No data';
};
