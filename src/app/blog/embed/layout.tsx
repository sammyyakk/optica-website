export const metadata = {
  title: "BVP Optica Blog Embed",
};

export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  // Embed pages render bare inside an iframe: no navbar, footer or smooth scroll.
  return (
    <div className="embed-container" data-embed="true">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            [data-embed="true"] ~ * { display: none !important; }
            nav, .custom-cursor, header.site-header { display: none !important; }
            #main-content { padding: 0 !important; margin: 0 !important; }
            html, body { background: #0a0320 !important; }
          `,
        }}
      />
      {children}
    </div>
  );
}
