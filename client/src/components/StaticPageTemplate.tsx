import React from 'react';

interface StaticPageTemplateProps {
  title: string;
  children: React.ReactNode;
}

const StaticPageTemplate: React.FC<StaticPageTemplateProps> = ({ title, children }) => {
  // Set the document title
  React.useEffect(() => {
    document.title = `${title} - Visit Gilgit-Baltistan`;
    return () => {
      document.title = 'Visit Gilgit-Baltistan';
    };
  }, [title]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">{title}</h1>
      <div className="prose prose-lg max-w-none">
        {children}
      </div>
    </div>
  );
};

export default StaticPageTemplate;