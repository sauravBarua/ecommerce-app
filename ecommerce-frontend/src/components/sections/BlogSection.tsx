import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const BlogSection = () => {
  const blogPosts = [
    {
      id: 1,
      title: "The Future of Mobile Technology",
      excerpt:
        "Discover the latest trends and innovations shaping the mobile industry in 2025.",
      image: "/images/post-item1.jpg",
      author: "John Smith",
      date: "Dec 15, 2024",
      slug: "future-of-mobile-technology",
    },
    {
      id: 2,
      title: "Smart Watch Health Features",
      excerpt:
        "How modern smartwatches are revolutionizing personal health monitoring.",
      image: "/images/post-item2.jpg",
      author: "Sarah Johnson",
      date: "Dec 12, 2024",
      slug: "smart-watch-health-features",
    },
    {
      id: 3,
      title: "Best Budget Smartphones 2025",
      excerpt:
        "Top affordable smartphone options that don't compromise on quality.",
      image: "/images/post-item3.jpg",
      author: "Mike Chen",
      date: "Dec 10, 2024",
      slug: "best-budget-smartphones-2025",
    },
  ];

  return (
    <section
      id="latest-blog"
      className="py-16 lg:py-24 w-full"
      style={{ backgroundColor: "#F3F3F3" }}
    >
      <div className="w-[80%] mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 uppercase mb-4">
            Latest Blog
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Stay updated with the latest tech news, reviews, and insights from
            our expert team.
          </p>
        </div>

        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post) => (
            <Card
              key={post.id}
              className="group overflow-hidden border-0 p-0 shadow-md hover:shadow-xl transition-shadow duration-300"
            >
              <CardContent className="p-0">
                {/* Post Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Post Content */}
                <div className="p-6">
                  <div className="space-y-4">
                    {/* Meta Info */}
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{post.date}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>

                    {/* Excerpt */}
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {post.excerpt}
                    </p>

                    {/* Read More */}
                    <div className="pt-2">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                      >
                        Read More →
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Link href="/blog">
            <button className="px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white font-medium uppercase tracking-wide transition-colors">
              View All Posts
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
