"""
Name: Evan Davis
Date: 04/25/2026
Course: CSC / Machine Learning
Description:
This program trains a Long Short-Term Memory (LSTM) neural network
to generate text based on the "Alice in Wonderland" dataset.
The model learns patterns in sequences of characters and predicts
the next character to generate new text similar to the original book.
"""

# Import required libraries
import numpy as np
import random
import sys

from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, LSTM
from tensorflow.keras.utils import to_categorical


# Load and Prepare Dataset


# Load text file (make sure alice.txt is in same folder)
filename = "alice.txt"
raw_text = open(filename, 'r', encoding='utf-8').read()

# Convert text to lowercase for consistency
raw_text = raw_text.lower()

# Create mapping of unique characters
chars = sorted(list(set(raw_text)))
char_to_int = dict((c, i) for i, c in enumerate(chars))
int_to_char = dict((i, c) for i, c in enumerate(chars))

# Summary of dataset
n_chars = len(raw_text)
n_vocab = len(chars)

print("Total Characters:", n_chars)
print("Total Vocabulary:", n_vocab)


# Prepare Input Sequences


sequence_length = 100
dataX = []
dataY = []

for i in range(0, n_chars - sequence_length, 1):
    seq_in = raw_text[i:i + sequence_length]
    seq_out = raw_text[i + sequence_length]
    dataX.append([char_to_int[char] for char in seq_in])
    dataY.append(char_to_int[seq_out])

n_patterns = len(dataX)
print("Total Patterns:", n_patterns)

# Reshape input for LSTM [samples, time steps, features]
X = np.reshape(dataX, (n_patterns, sequence_length, 1))
X = X / float(n_vocab)

# One-hot encode output
y = to_categorical(dataY)


# Build LSTM Model


model = Sequential()
model.add(LSTM(256, input_shape=(X.shape[1], X.shape[2])))
model.add(Dense(y.shape[1], activation='softmax'))

model.compile(loss='categorical_crossentropy', optimizer='adam')

print(model.summary())


# Train Model


model.fit(X, y, epochs=5, batch_size=128)


# Generate Text


# Pick random seed
start = np.random.randint(0, len(dataX)-1)
pattern = dataX[start]

print("\n--- Seed Text ---")
print("".join([int_to_char[value] for value in pattern]))

# Generate characters
generated_text = ""

for i in range(300):
    x_input = np.reshape(pattern, (1, len(pattern), 1))
    x_input = x_input / float(n_vocab)

    prediction = model.predict(x_input, verbose=0)
    index = np.argmax(prediction)
    result = int_to_char[index]

    generated_text += result

    pattern.append(index)
    pattern = pattern[1:len(pattern)]

print("\n--- Generated Text ---")
print(generated_text)