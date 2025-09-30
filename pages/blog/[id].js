import Head from "next/head";
import Layout from "@/components/layout/Layout";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import localData from "../../util/blog.json";
import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5000";

const api = axios.create({ baseURL });

function resolveImageUrl(imageField) {
  if (!imageField) return "";
  if (imageField.startsWith("http") || imageField.startsWith("//")) return imageField;
  if (imageField.startsWith("/")) return `${baseURL}${imageField}`;
  return `${baseURL}${imageField}`;
}

function formatDateToYYYYMMDD(dateString) {
  if (!dateString) return "";
  try {
    return new Date(dateString).toISOString().split("T")[0]; // YYYY-MM-DD
  } catch {
    return dateString;
  }
}

export default function BlogDetails() {
  const Router = useRouter();
  const { id } = Router.query;
  const [blogPost, setBlogPost] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoading(true);

    (async () => {
      try {
        const res = await api.get(`/api/blogs/${id}`, {
          validateStatus: (s) => s === 200 || s === 304,
        });

        const serverBlog = res?.data?.blog ?? (res?.data?.data ?? null);
        if (serverBlog && mounted) {
          setBlogPost(serverBlog);
          return;
        }

        const found = localData.find((d) => String(d.id) === String(id) || d.slug === id);
        if (mounted) setBlogPost(found || null);
      } catch (err) {
        console.error("Fetch blog failed:", err);
        const found = localData.find((d) => String(d.id) === String(id) || d.slug === id);
        if (mounted) setBlogPost(found || null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <div>Loading...</div>;

  if (!blogPost) {
    return (
      <div className="container section-py-120">
        <h3>Blog not found</h3>
        <p>
          <Link href="/blogs">Go back to blog list</Link>
        </p>
      </div>
    );
  }

  // Determine site base URL for canonical - prefer explicit env var
  const siteURL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

  const canonicalPath = `/blogs/${blogPost.slug || blogPost.id}`;
  const canonicalUrl = `${siteURL.replace(/\/$/, "")}${canonicalPath}`;

  const pageTitle = blogPost.metatitle || blogPost.blogName || blogPost.title || "Blog";
  const pageDescription =
    blogPost.metaDiscription ||
    (blogPost.blogDiscription || blogPost.description || "")
      .replace(/<[^>]+>/g, "")
      .trim()
      .slice(0, 160);

  const ogImage = resolveImageUrl(blogPost.image || blogPost.img || blogPost.imagePath);

  return (
    <>
      <Head>
        <title>{pageTitle}</title>

        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={canonicalUrl} />

        {/* Twitter */}
        <meta name="twitter:card" content={ogImage ? "summary_large_image" : "summary"} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        {ogImage && <meta name="twitter:image" content={ogImage} />}
      </Head>

      <Layout headerStyle={3} footerStyle={1} breadcrumbTitle={blogPost.blogName || blogPost.title}>
        <section className="blog-standard-area section-py-120">
          <div className="container">
            <div className="row">
              <div className="col-lg-8">
                <div className="blog__standard-post blog__details-wrapper">
                  <div className="blog__standard-thumb">
                    <img
                      src={ogImage}
                      className="w-100"
                      alt={blogPost.blogName || blogPost.title || "img"}
                    />
                  </div>

                  <div className="blog__standard-content blog-details-content">
                    <h3 className="title">{blogPost.blogName || blogPost.title}</h3>
                    <ul className="list-wrap blog__post-meta">
                      <li>
                        <i className="flaticon-account" /> by <Link href="#">{blogPost.authorName || "Admin"}</Link>
                      </li>
                      <li>
                        <i className="flaticon-calendar-date" /> {formatDateToYYYYMMDD(blogPost.createdAt)}
                      </li>
                      <li>
                        <i className="flaticon-help" /> {blogPost.commentsCount || 0} Comments
                      </li>
                    </ul>

                    <p
                      dangerouslySetInnerHTML={{
                        __html: blogPost.blogDiscription || blogPost.description || "",
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <aside className="blog-sidebar">
                  <div className="blog-widget">
                    <h4 className="widget-title">Categories</h4>
                    <div className="shop-cat-list">
                      <ul className="list-wrap">
                        <li>
                          <div className="form-check">
                            <label className="form-check-label" htmlFor="cat_1">
                              {blogPost.category || blogPost.blogName}
                            </label>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="blog-widget">
                    <h4 className="widget-title">Recent Posts</h4>
                    <div className="rc-post-item">
                      <div className="rc-post-thumb">
                        <Link href="/blog-details">
                          <img src="/assets/img/blog/blog_standard01.jpg" alt="img" />
                        </Link>
                      </div>
                      <div className="rc-post-content">
                        <h4 className="title">
                          <Link href="/blog-details">The Growing Need Management</Link>
                        </h4>
                        <span className="date">
                          <i className="flaticon-calendar-date" /> 25 Dec, 2023
                        </span>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
}
