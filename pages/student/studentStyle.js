 import styled from 'styled-components' 

const Styles = styled.div`
   
.bg-gradient-primary {
    background-image: linear-gradient(128deg, #1e6dbd, #3287db);
}
.lead {
    font-size: 1.125rem;
    font-weight: 400;
}
.userAv.justify-space-between {
    display: flex;
    align-items: center;
    padding: 40px 0;
}
.btn-outline-white {
    border: 1px solid #fff;
    padding: 5px 20px;
    display: inline-block;
    color: #fff;
    border-radius: 5px;
    line-height: 31px;
    font-size: 16px;
    text-transform: capitalize;
}
li.nav-item a {
    color: #fff;
    padding: 5px 20px !important;
    display: inline-block;
}

 .card {
    background: #f6f6f6;
    padding: 0;
}
.navbar 
 {
    border-radius: 0;
    border-top: 1px solid hsla(0, 0%, 100%, .15);
}
.ratio.ratio-16x9 {
    overflow: hidden;
}
 .list-group-item.active {
    background: #cecece;
    border-color: #cecece;
}
.accordion-button:focus {
   box-shadow: none;
}
.lp-wrapper{
  position: relative;
  padding: 32px;
  background: #f5f7f9; 
  margin: 0 auto;
  box-sizing: border-box;
}

/* Title */
.lp-title{
  font-family: "Inter", sans-serif;
  margin-bottom: 18px;
  color: #333;
  font-size: 22px;
  font-weight: 600;
}

/* 2-per-row grid */
.lp-list{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

/* single item */
.lp-item{
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 2px 0 rgba(0,0,0,0.03), inset 0 -6px 0 rgba(0,0,0,0.02);
}

/* left side */
.lp-left{
  display:flex;
  gap:12px;
  align-items:center;
}

/* progress badge */
.lp-progress{
  width:56px;
  height:56px;
  display:flex;
  align-items:center;
  justify-content:center;
}
.lp-progress-badge{
  background:#2b84f6;
  color:#fff;
  width:48px;
  height:48px;
  border-radius:6px;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:700;
  box-shadow: 0 6px 18px rgba(43,132,246,0.12);
}

/* meta */
.lp-meta .lp-name{
  font-weight:600;
  color:#222;
}
.lp-meta .lp-sub{
  font-size:13px;
  color:#8b95a3;
  margin-top:3px;
}

/* actions */
.lp-actions .lp-resume-btn{
  background:transparent;
  border:1px solid #e2e6ea;
  padding:8px 14px;
  border-radius:6px;
  cursor:pointer;
  color:#333;
}
.lp-actions .lp-resume-btn:hover{
  background:#f0f5ff;
  border-color:#c9ddff;
}

/* Popup */
.lp-popup{
  position:absolute;
  width:300px; /* same as popupWidth in JS */
  z-index:60;
  transform:translateY(-8%);
  transition:transform .12s ease, opacity .12s ease;
  opacity:1;
  pointer-events:auto;
}

.lp-popup-inner{
  background:#fff;
  border-radius:8px;
  padding:16px;
  box-shadow: 0 10px 30px rgba(24,39,75,0.12);
  border: 1px solid rgba(0,0,0,0.04);
}

/* Arrow when popup is on the right of card (arrow pointing left) */
.lp-popup-arrow.arrow-right{
  position:absolute;
  left: -10px;
  top: 44px;
  width: 0;
  height: 0;
  border-top: 10px solid transparent;
  border-bottom: 10px solid transparent;
  border-right: 10px solid #fff;
  filter: drop-shadow(-3px 3px 4px rgba(24,39,75,0.06));
}

/* Arrow when popup is on the left of card (arrow pointing right) */
.lp-popup-arrow.arrow-left{
  position:absolute;
  right: -10px;
  top: 44px;
  width: 0;
  height: 0;
  border-top: 10px solid transparent;
  border-bottom: 10px solid transparent;
  border-left: 10px solid #fff;
  filter: drop-shadow(3px 3px 4px rgba(24,39,75,0.06));
}

/* header */
.lp-popup-header{
  display:flex;
  gap:12px;
  align-items:center;
  margin-bottom:10px;
}
.lp-popup-icon{
  width:46px;
  height:46px;
  border-radius:8px;
  background:#e84f3d;
  display:flex;
  align-items:center;
  justify-content:center;
  color:#fff;
  font-weight:700;
}
.lp-popup-title{
  font-weight:700;
}
.lp-popup-sub{
  font-size:13px;
  color:#8b95a3;
}

/* info */
.lp-popup-info{
  margin:8px 0 10px;
  color:#6b7280;
  font-size:13px;
}
.lp-popup-line{
  display:flex;
  gap:8px;
  align-items:center;
}

/* cta buttons */
.lp-popup-cta{
  display:flex;
  gap:10px;
  margin-top:8px;
}
.btn-primary{
  background:#1e88ff;
  border: none;
  color:#fff;
  padding:8px 12px;
  border-radius:6px;
}

 .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px 0;
            margin-bottom: 30px;
        }
        .header h1 {
            font-weight: bold;
            color: #343a40;
            margin-bottom: 0;
        }
        .header .my-learning-link {
            color: #6f42c1;  
            text-decoration: none;
            font-weight: bold;
        } 


        .course-card {
            background-color: #fff; 
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            margin-bottom: 20px;
            display: flex;  
            flex-direction: column;
            height: 100%; 
        }

        .course-card-content-wrapper {
            display: flex;
            flex-grow: 1;  
            padding: 0;  
            margin: 0;  
        }

        .course-card .video-section {
            position: relative;
            background-color: #343a40;  
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
            min-height: 100%;  
        }
        .course-card .video-section img {
            width: 100%;
            height: 100%;
            object-fit: cover;  
            position: absolute;
            top: 0;
            left: 0;
            opacity: 0.8;  
        }
   .play-button {
            position: relative; 
            background-color: rgba(255, 255, 255, 0.9);
            border-radius: 50%;
            width: 50px;
            height: 50px;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            z-index: 10;
        }
        .course-card .play-button svg {
            color: #6f42c1; /* Purple play icon */
            font-size: 1.5rem;
        }

        .course-card .text-section {
            padding: 15px;
            display: flex;
            flex-direction: column;
            justify-content: space-between; /* Pushes lecture info to bottom */
        }
        .course-card .text-section h5 {
            font-size: 0.95rem; /* Slightly smaller to fit */
            font-weight: 600;
            color: #343a40;
            margin-bottom: 5px;
            line-height: 1.3;
        }
        .course-card .text-section .lecture-title {
            font-size: 0.8rem; /* Smaller for lecture title */
            color: #495057;
            margin-bottom: 10px; /* Reduced margin */
        }
        .course-card .text-section .lecture-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.8rem; /* Smaller for info */
            color: #6c757d;
        }
        .course-card .progress-bar-container {
            height: 5px;
            background-color: #e9ecef;
            border-radius: 0;
            margin-top: auto; /* Push progress bar to bottom */
        }
        .course-card .progress-bar-custom {
            height: 100%;
            background-color: #6f42c1; /* Purple progress */
            border-radius: 0;
            width: var(--progress-width, 0%); /* Use CSS variable for width */
        }






`

export default Styles
