// Frontend utility component - Part 5
import React from 'react';

export const UtilityComponent5: React.FC = () => {
  return (
    <div className="utility-component-5">
      <h3>Utility Component 5</h3>
      <p>This is utility component number 5 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction5 = (data: any) => {
  return data ? data.toString() : 'No data';
};
