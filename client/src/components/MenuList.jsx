import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Item from "./Item";
import useAddToCart from "../hooks/useAddToCart";
import useFetch from "../hooks/useFetch";
import { Outlet, useParams, useSearchParams } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";
import { toast } from "react-toastify";
import { canAnimate, gsap, ScrollTrigger, useGsap } from "../animation/motion";

/** Sends a copy of the dish photo flying into the floating cart button. */
const flyToCart = (card) => {
  if (!canAnimate() || !card) return;
  const img = card.querySelector(".dish-img");
  const cart = document.querySelector(".cart-fab");
  if (!img || !cart) return;

  const from = img.getBoundingClientRect();
  const to = cart.getBoundingClientRect();
  const clone = img.cloneNode();
  Object.assign(clone.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: 0,
    zIndex: 150,
    pointerEvents: "none",
  });
  document.body.appendChild(clone);

  gsap.to(clone, {
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.top + to.height / 2 - (from.top + from.height / 2),
    scale: 0.12,
    rotate: 360,
    duration: 0.8,
    ease: "power2.in",
    onComplete: () => {
      clone.remove();
      gsap.fromTo(
        cart,
        { scale: 1.35 },
        { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" },
      );
    },
  });
};

const MenuList = () => {
  const { filter } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const root = useRef(null);

  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 6;
  const [totalPages, setTotalPages] = useState(0);
  const [items, setItems] = useState(null);

  // Track which item id was just added so we can show a brief "Added!" state
  const [addedItemId, setAddedItemId] = useState(null);

  const { isLoading, error, performFetch } = useFetch(
    `/menu/${filter ? filter : ""}?page=${page}&limit=${limit}`,
    (response) => {
      setItems(response.result);
      setTotalPages(response.totalPages);
    },
  );

  const [loadingDelay, setLoadingDelay] = useState(false);

  useEffect(() => {
    setLoadingDelay(true);
    const timer = setTimeout(() => {
      performFetch();
      setLoadingDelay(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [filter, page, limit]);

  const showList = !(loadingDelay || isLoading) && error == null && items;

  // Cards tumble in every time a new page of dishes arrives
  useGsap(
    () => {
      if (!showList) return;
      gsap.from(".dish", {
        y: 90,
        opacity: 0,
        rotate: (i) => (i % 2 ? 5 : -5),
        scale: 0.9,
        duration: 0.8,
        ease: "back.out(1.4)",
        stagger: 0.08,
        clearProps: "all",
      });
      gsap.from(".dish-img", {
        scale: 0,
        rotate: -120,
        duration: 0.9,
        ease: "back.out(1.5)",
        stagger: 0.08,
        delay: 0.15,
        clearProps: "all",
      });
      ScrollTrigger.refresh();
    },
    root,
    [showList, items],
  );

  const addToCart = useAddToCart();

  const handleAddToCart = (item, event) => {
    // False when the guest kept the cart they had from another restaurant
    if (!addToCart(item)) return;
    flyToCart(event.currentTarget.closest(".dish"));
    toast.success(`${item.food_name} added to cart!`, {
      autoClose: 1800,
      hideProgressBar: true,
    });

    // Show the "added" state on the button for 1.2 seconds, then revert
    setAddedItemId(item._id);
    setTimeout(() => setAddedItemId(null), 1200);
  };

  const handlePageChange = (newPage) => {
    setSearchParams({ page: newPage, limit }, { preventScrollReset: true });
  };

  let content = null;

  if (loadingDelay || isLoading) {
    content = <LoadingSpinner />;
  } else if (error != null) {
    content = (
      <div className="menu-error">
        <p className="sticker">Oops!</p>
        <p>We could not load the menu right now. Please try again later.</p>
      </div>
    );
  } else {
    content = (
      <ul className="menu-list">
        {items &&
          items.map((item) => {
            const isAdded = addedItemId === item._id;
            return (
              <li key={item._id} data-elementid={item._id} className="dish">
                <button
                  onClick={(event) => handleAddToCart(item, event)}
                  className={`dish-add ${isAdded ? "added" : ""}`}
                  disabled={isAdded}
                  aria-label={
                    isAdded
                      ? `${item.food_name} added`
                      : `Add ${item.food_name} to cart`
                  }
                  type="button"
                >
                  <span aria-hidden="true">{isAdded ? "✓" : "+"}</span>
                </button>
                <Item item={item} />
              </li>
            );
          })}
      </ul>
    );
  }

  return (
    <div className="menu-container" ref={root}>
      {content}
      <div className="menu-pagination">
        <button
          className="pill pill--outline"
          disabled={isLoading || page <= 1}
          onClick={() => handlePageChange(page - 1)}
          type="button"
        >
          &larr; Previous
        </button>
        <span className="menu-pagination-text">
          Page {page} of {totalPages}
        </span>
        <button
          className="pill pill--outline"
          disabled={isLoading || page >= totalPages}
          onClick={() => handlePageChange(page + 1)}
          type="button"
        >
          Next &rarr;
        </button>
      </div>
      <Outlet />
    </div>
  );
};

MenuList.propTypes = {
  filter: PropTypes.string,
};

export default MenuList;
