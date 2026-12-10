import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxOptions } from "@/lib/blog/mdx";
import { mdxComponents } from "./MDXComponents";
import styles from "./blog-prose.module.css";

// Server component: renders MDX with the shared pipeline and wraps it in the prose scope.
export default function BlogPostMDXContent({
  source,
  embed = false,
}: {
  source: string;
  embed?: boolean;
}) {
  return (
    <div className={`${styles.prose} ${embed ? styles.embed : ""}`} data-blog-prose>
      <MDXRemote
        source={source}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        options={{ mdxOptions: mdxOptions as any }}
        components={mdxComponents}
      />
    </div>
  );
}
