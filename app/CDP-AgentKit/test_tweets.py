import os

import tweepy


if __name__ == "__main__":
    # Set TWITTER_BEARER_TOKEN in the environment; never hardcode credentials.
    client = tweepy.Client(bearer_token=os.environ["TWITTER_BEARER_TOKEN"])

    try:
        # The recent search endpoint requires max_results between 10 and 100
        response = client.search_recent_tweets(query="crypto", max_results=10)
        for tweet in response.data or []:
            print(tweet.text)
    except Exception as e:
        print("Error fetching tweets:", e)
