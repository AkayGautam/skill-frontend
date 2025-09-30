import React, { useState, useEffect } from "react"
// import data from "../../util/blog.json"
import BlogCard1 from "./BlogCard1"
import BlogCard2 from "./BlogCard2"
import Pagination from "./Pagination"
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
});

export default function BlogPost({ style, showItem, showPagination }) {

    const [blogs, setBlogs] = useState([]);
      const [loading, setLoading] = useState(true);
    async function fetchBlogs() {
        setLoading(true);
        try {
          const { data } = await api.get("/api/blogs");
          if (data.success) setBlogs(data.data || []);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    
      useEffect(() => {
        fetchBlogs();
      }, []);
    
     // console.log("Blogs: ",blogs);

    const [currentPage, setCurrentPage] = useState(1);
    const limit = showItem;

    const [pagination, setPagination] = useState([]);
    const [limitPerPage, setLimitPerPage] = useState(limit);
    const totalPages = Math.ceil(blogs.length / limitPerPage);

    useEffect(() => {
        createPagination();
    }, [limitPerPage, blogs.length]);

    const createPagination = () => {
        const pageCount = Math.ceil(blogs.length / limitPerPage);
        const paginationArray = new Array(pageCount).fill().map((_, idx) => idx + 1);
        setPagination(paginationArray);
    };

    const startIndex = (currentPage - 1) * limitPerPage;
    const endIndex = startIndex + limitPerPage;
    const paginatedProducts = blogs.slice(startIndex, endIndex);

    const paginationStart = Math.floor((currentPage - 1) / 4) * 4;
    const paginationEnd = paginationStart + 4;
    const paginationGroup = pagination.slice(paginationStart, paginationEnd);

    const next = () => {
        setCurrentPage((page) => page + 1);
    };

    const prev = () => {
        setCurrentPage((page) => page - 1);
    };

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleActive = (item) => {
        setCurrentPage(item);
    };

    return (
        <>
            {paginatedProducts.length === 0 && <h3 className="text-center">Blog not found</h3>}

            {paginatedProducts.map(item => (
                <React.Fragment key={item.id}>
                    {style !== 2 ? <BlogCard1 item={item} /> : <BlogCard2 item={item} />}
                </React.Fragment>
            ))}

            {showPagination && (
                <Pagination
                    getPaginationGroup={paginationGroup}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    next={next}
                    prev={prev}
                    handlePageChange={handlePageChange}
                    handleActive={handleActive}
                />
            )}
        </>
    );
}
