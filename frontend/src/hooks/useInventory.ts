import useProducts from "./useProducts";
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import type { ClothingProduct } from "../data/data";
import axios from "axios";
import getAuthHeader from "../utils/getAuthHeader";

export default function useInventory() {
  const { products, getProductsFromDB } = useProducts();
  const [responseMessage, setResponseMessage] = useState<string>("");

  const [clothesArticle, setClothesArticle] = useState<ClothingProduct>({
    id: -1,
    name: "",
    image: "",
    fit: "men",
    category: "hoodie",
    size: "M",
    color: "",
    description: "",
    price: 0,
    quantity: 0,
    itemQuantity: 0,
  });

  function handleOnChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    const numericFields = ["id", "price", "quantity", "itemsQuantity"];

    setClothesArticle((prevArticle) => ({
      ...prevArticle,
      [name]: numericFields.includes(name) ? Number(value) : value,
    }));
  }

  async function handleOnSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    //if the input on the form is a brand new article
    //then use the POST route to create a new clothing article
    if (clothesArticle.id === -1) {
      try {
        await axios
          .post(
            "http://localhost:3000/data",
            {
              ...clothesArticle,
              id: parseInt((Math.random() * 10000 + 50).toFixed(0)),
            },
            getAuthHeader(),
          )
          .then((response) => setResponseMessage(response.data.message));
        await getProductsFromDB();
        setClothesArticle({
          id: -1,
          name: "",
          image: "",
          fit: "men",
          category: "hoodie",
          size: "M",
          color: "",
          description: "",
          price: 0,
          quantity: 0,
          itemQuantity: 0,
        });
      } catch (error) {
        console.log(error);
      }
    } else {
      try {
        await axios
          .patch(
            `http://localhost:3000/data/${clothesArticle.id}`,
            clothesArticle,
            getAuthHeader(),
          )
          .then((response) => setResponseMessage(response.data.message))
          .then(() => getProductsFromDB());
        setClothesArticle({
          id: -1,
          name: "",
          image: "",
          fit: "men",
          category: "hoodie",
          size: "M",
          color: "",
          description: "",
          price: 0,
          quantity: 0,
          itemQuantity: 0,
        });
      } catch (error) {
        console.log(error);
      }
    }
  }

  async function handleObliterateItem(id: number) {
    try {
      await axios
        .delete(`http://localhost:3000/data/${id}`, getAuthHeader())
        .then((response) => setResponseMessage(response.data.message))
        .then(() => getProductsFromDB());
    } catch (error) {
      console.log(error);
    }
  }

  function handleEditItem(id: number) {
    const editThisItem: ClothingProduct = products.find(
      (item) => item.id === id,
    ) || { ...clothesArticle };
    setClothesArticle({ ...editThisItem });
  }

  return {
    products,
    clothesArticle,
    responseMessage,
    getProductsFromDB,
    handleOnSubmit,
    handleOnChange,
    handleObliterateItem,
    handleEditItem,
  };
}
