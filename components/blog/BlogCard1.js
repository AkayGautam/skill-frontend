import Link from "next/link"

export default function BlogCard1({ item }) {

    const baseURL = process.env.NEXT_PUBLIC_API_URL;
    function slugify(text) {
  return text
    .toString()
    .toLowerCase()   
    .trim() 
    .replace(/\s+/g, "-") 
    .replace(/[^\w\-]+/g, "") 
    .replace(/\-\-+/g, "-");  
}

    return (
        <>
            <div className="col-lg-4 col-md-6 col-sm-9">
                <div className="blog__post-item shine__animate-item">
                    <div className="blog__post-thumb">
                        <Link href={`/blog/${slugify(item.id)}`} className="shine__animate-link">
                        <img src={`${baseURL}${item.image}`}  alt="img" /></Link>
                    </div>
                    <div className="blog__post-content">
                        <Link href={`/blog/${slugify(item.id)}`} className="cat">Category</Link>
                        <h4 className="title"><Link href={`/blog/${item.id}`}>{item.blogName}</Link></h4>
                        <ul className="list-wrap blog__post-meta">
                            <li><i className="flaticon-account" /> by: {item.authorName}</li>
                            <li><i className="flaticon-calendar-date" /> {new Date(item.createdAt).toISOString().split("T")[0]} </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    )
}
