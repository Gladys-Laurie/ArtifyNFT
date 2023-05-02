// Frontend utility component - Part 2
import React from 'react';

export const UtilityComponent2: React.FC = () => {
  return (
    <div className="utility-component-2">
      <h3>Utility Component 2</h3>
      <p>This is utility component number 2 for the NFT marketplace.</p>
    </div>
  );
};

export const HelperFunction2 = (data: any) => {
  return data ? data.toString() : 'No data';
};
