import { useState } from "react";
import { IS_DEMO } from "../demo/isDemo";
import { demoRequest } from "../demo/demoApi";

/**
 * Our useFetch hook should be used for all communication with the server.
 *
 * route - This is the route you want to access on the server. It should NOT include the /api part, so should be /user or /user/{id}
 * onReceived - a function that will be called with the response of the server. Will only be called if everything went well!
 *
 * Our hook will give you an object with the properties:
 *
 * isLoading - true if the fetch is still in progress
 * error - will contain an Error object if something went wrong
 * performFetch - this function will trigger the fetching. It is up to the user of the hook to determine when to do this!
 * cancelFetch - this function will cancel the fetch, call it when your component is unmounted
 */
const useFetch = (route, onReceived) => {
  /**
   * We use the AbortController which is supported by all modern browsers to handle cancellations
   * For more info: https://developer.mozilla.org/en-US/docs/Web/API/AbortController
   */
  // TODO: uncomment the following lines to enable cancellation
  const controller = new AbortController();
  // const signal = controller.signal;
  const cancelFetch = () => {
    controller.abort();
  };

  if (route.includes("api/")) {
    /**
     * We add this check here to provide a better error message if you accidentally add the api part
     * As an error that happens later because of this can be very confusing!
     */
    throw Error(
      "when using the useFetch hook, the route should not include the /api/ part",
    );
  }

  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Add any args given to the function to the fetch function
  const performFetch = (options) => {
    setError(null);
    setIsLoading(true);

    const baseOptions = {
      method: "GET",
      headers: {
        "content-type": "application/json",
      },
      // Send the auth cookie along, also when the API lives on another origin
      credentials: "include",
    };

    const fetchData = async () => {
      // We add the /api subsection here to make it a single point of change if our configuration changes
      const url = `${process.env.BASE_SERVER_URL}/api${route}`;

      // TODO: uncomment the following line to enable cancellation
      // const res = await fetch(url, { ...baseOptions, ...options, signal });
      let jsonResult;
      if (IS_DEMO) {
        // The static demo answers from bundled sample data, without a request
        jsonResult = await demoRequest(route, options);
      } else {
        const res = await fetch(url, { ...baseOptions, ...options });

        if (!res.ok) {
          setError(
            `Fetch for ${url} returned an invalid status (${
              res.status
            }). Received: ${JSON.stringify(res)}`,
          );
        }

        jsonResult = await res.json();
      }

      if (jsonResult.success === true) {
        onReceived(jsonResult);
      } else {
        setError(
          jsonResult.message ||
            jsonResult.error ||
            jsonResult.msg ||
            `The result from our API did not have an error message. Received: ${JSON.stringify(
              jsonResult,
            )}`,
        );
      }

      setIsLoading(false);
    };

    fetchData().catch((error) => {
      setError(error);
      setIsLoading(false);
    });
  };

  // TODO: uncomment the following line to enable cancellation
  return { isLoading, error, performFetch, cancelFetch };
  // return { isLoading, error, performFetch };
};

export default useFetch;
