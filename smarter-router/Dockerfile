FROM golang:1.21-alpine AS builder
WORKDIR /app
RUN apk add --no-cache git
RUN git clone https://github.com/peva3/SmarterRouter.git .
RUN go mod download
RUN go build -o smarter-router .

FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /root/
COPY --from=builder /app/smarter-router .
EXPOSE 11436
CMD ["./smarter-router"]
